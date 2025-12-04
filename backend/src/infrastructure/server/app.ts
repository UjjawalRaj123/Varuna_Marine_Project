import express, { Express, Request, Response } from 'express';
import { InMemoryRouteRepository, InMemoryComplianceRepository, InMemoryBankRepository, InMemoryPoolRepository, initializeInMemoryData } from '../../adapters/outbound/in-memory/repositories';
import { ComputeComplianceBalanceUseCase, BankSurplusUseCase, ApplyBankedUseCase, CreatePoolUseCase } from '../../core/application/use-cases';
import { calculatePercentDifference, isCompliant, FUEL_EU_CONSTANTS } from '../../core/domain/fuel-eu-logic';

export function createApp(): Express {
  const app = express();
  app.use(express.json());
  
  // Enable CORS
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    if (req.method === 'OPTIONS') {
      res.sendStatus(200);
    } else {
      next();
    }
  });

  // Initialize in-memory data
  initializeInMemoryData();

  // Initialize repositories
  const routeRepo = new InMemoryRouteRepository();
  const complianceRepo = new InMemoryComplianceRepository();
  const bankRepo = new InMemoryBankRepository();
  const poolRepo = new InMemoryPoolRepository();

  // Initialize use cases
  const computeCBUseCase = new ComputeComplianceBalanceUseCase(complianceRepo, routeRepo);
  const bankSurplusUseCase = new BankSurplusUseCase(bankRepo, complianceRepo);
  const applyBankedUseCase = new ApplyBankedUseCase(bankRepo, complianceRepo);
  const createPoolUseCase = new CreatePoolUseCase(poolRepo, complianceRepo);

  // Routes endpoints
  app.get('/routes', async (req: Request, res: Response) => {
    try {
      const routes = await routeRepo.getAllRoutes();
      res.json(routes);
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  app.post('/routes/:id/baseline', async (req: Request, res: Response) => {
    try {
      const route = await routeRepo.setBaseline(req.params.id, true);
      res.json(route);
    } catch (error) {
      res.status(400).json({ error: (error as Error).message });
    }
  });

  app.get('/routes/comparison', async (req: Request, res: Response) => {
    try {
      const routes = await routeRepo.getAllRoutes();
      const baseline = routes.find((r: any) => r.isBaseline);
      
      if (!baseline) {
        return res.status(400).json({ error: 'No baseline set' });
      }

      const comparisons = routes
        .filter((r: any) => r.year === baseline.year && r.routeId !== baseline.routeId)
        .map((route: any) => ({
          routeId: route.routeId,
          baselineIntensity: baseline.ghgIntensity,
          comparisonIntensity: route.ghgIntensity,
          percentDiff: calculatePercentDifference(baseline.ghgIntensity, route.ghgIntensity),
          compliant: isCompliant(route.ghgIntensity, FUEL_EU_CONSTANTS.TARGET_INTENSITY_2025),
        }));

      res.json(comparisons);
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  // Compliance endpoints
  app.get('/compliance/cb', async (req: Request, res: Response) => {
    try {
      const { shipId, year } = req.query;
      if (!shipId || !year) {
        return res.status(400).json({ error: 'shipId and year required' });
      }

      const cb = await computeCBUseCase.execute(String(shipId), Number(year));
      res.json(cb);
    } catch (error) {
      res.status(400).json({ error: (error as Error).message });
    }
  });

  app.get('/compliance/adjusted-cb', async (req: Request, res: Response) => {
    try {
      const { shipId, year } = req.query;
      if (!shipId || !year) {
        return res.status(400).json({ error: 'shipId and year required' });
      }

      const adjustedCB = await complianceRepo.getAdjustedCB(String(shipId), Number(year));
      res.json({ shipId, year, adjustedCB });
    } catch (error) {
      res.status(400).json({ error: (error as Error).message });
    }
  });

  // Banking endpoints
  app.get('/banking/records', async (req: Request, res: Response) => {
    try {
      const { shipId, year } = req.query;
      if (!shipId || !year) {
        return res.status(400).json({ error: 'shipId and year required' });
      }

      const records = await bankRepo.getBankRecords(String(shipId), Number(year));
      const available = await bankRepo.getAvailableBanked(String(shipId), Number(year));
      res.json({ records, available });
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  app.post('/banking/bank', async (req: Request, res: Response) => {
    try {
      const { shipId, year, sourceYear } = req.body;
      if (!shipId || !year || !sourceYear) {
        return res.status(400).json({ error: 'shipId, year, sourceYear required' });
      }

      const entry = await bankSurplusUseCase.execute(shipId, year, sourceYear);
      res.json(entry);
    } catch (error) {
      res.status(400).json({ error: (error as Error).message });
    }
  });

  app.post('/banking/apply', async (req: Request, res: Response) => {
    try {
      const { shipId, year, amount } = req.body;
      if (!shipId || !year || !amount) {
        return res.status(400).json({ error: 'shipId, year, amount required' });
      }

      const result = await applyBankedUseCase.execute(shipId, year, amount);
      res.json(result);
    } catch (error) {
      res.status(400).json({ error: (error as Error).message });
    }
  });

  // Pooling endpoints
  app.post('/pools', async (req: Request, res: Response) => {
    try {
      const { year, shipIds } = req.body;
      if (!year || !shipIds || !Array.isArray(shipIds)) {
        return res.status(400).json({ error: 'year and shipIds array required' });
      }

      const result = await createPoolUseCase.execute(year, shipIds);
      res.json(result);
    } catch (error) {
      res.status(400).json({ error: (error as Error).message });
    }
  });

  // Health check
  app.get('/health', (req: Request, res: Response) => {
    res.json({ status: 'ok' });
  });

  return app;
}
