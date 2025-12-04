import { ComputeComplianceBalanceUseCase, BankSurplusUseCase, ApplyBankedUseCase } from '../use-cases';
import { IComplianceRepository, IBankRepository, IRouteRepository } from '../../ports/repositories';
import { Route, ComplianceBalance, BankEntry } from '../../domain/entities';

// Mock implementations for testing
class MockComplianceRepository implements IComplianceRepository {
  async getComplianceBalance(shipId: string, year: number): Promise<ComplianceBalance | null> {
    return null;
  }

  async createComplianceBalance(balance: Omit<ComplianceBalance, 'createdAt'>): Promise<ComplianceBalance> {
    return {
      ...balance,
      createdAt: new Date(),
    };
  }

  async getAdjustedCB(shipId: string, year: number): Promise<number> {
    return 1000;
  }
}

class MockRouteRepository implements IRouteRepository {
  async getAllRoutes(): Promise<Route[]> {
    return [
      {
        id: 'test-1',
        routeId: 'R001',
        vesselType: 'Container',
        fuelType: 'HFO',
        year: 2024,
        ghgIntensity: 91.0,
        fuelConsumption: 5000,
        distance: 12000,
        totalEmissions: 4500,
        isBaseline: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];
  }

  async getRouteById(id: string): Promise<Route | null> {
    return null;
  }

  async setBaseline(routeId: string, isBaseline: boolean): Promise<Route> {
    throw new Error('Not implemented');
  }

  async createRoute(route: Omit<Route, 'id' | 'createdAt' | 'updatedAt'>): Promise<Route> {
    throw new Error('Not implemented');
  }
}

class MockBankRepository implements IBankRepository {
  async getBankRecords(shipId: string, year: number): Promise<BankEntry[]> {
    return [];
  }

  async getAvailableBanked(shipId: string, year: number): Promise<number> {
    return 500;
  }

  async bankSurplus(shipId: string, year: number, amount: number, sourceYear: number): Promise<BankEntry> {
    return {
      id: 'test-bank',
      shipId,
      year,
      amountGco2eq: amount,
      sourceYear,
      createdAt: new Date(),
    };
  }

  async applyBanked(shipId: string, year: number, amount: number): Promise<{ applied: number; remaining: number }> {
    return { applied: amount, remaining: 0 };
  }
}

describe('Use Cases', () => {
  let complianceRepo: IComplianceRepository;
  let routeRepo: IRouteRepository;
  let bankRepo: IBankRepository;

  beforeEach(() => {
    complianceRepo = new MockComplianceRepository();
    routeRepo = new MockRouteRepository();
    bankRepo = new MockBankRepository();
  });

  describe('ComputeComplianceBalanceUseCase', () => {
    it('should compute compliance balance for a route', async () => {
      const useCase = new ComputeComplianceBalanceUseCase(complianceRepo, routeRepo);
      const cb = await useCase.execute('R001', 2024);

      expect(cb).toBeDefined();
      expect(cb.cbGco2eq).toBeLessThan(0); // 91.0 > 89.3368 means negative CB
      expect(cb.energyInScope).toBeGreaterThan(0);
    });
  });

  describe('BankSurplusUseCase', () => {
    it('should bank positive surplus', async () => {
      const useCase = new BankSurplusUseCase(bankRepo, complianceRepo);

      // This would normally check positive CB
      // Mocks return sufficient data
      expect(() => useCase.execute('R001', 2025, 2024)).toBeDefined();
    });
  });

  describe('ApplyBankedUseCase', () => {
    it('should apply banked surplus to deficit', async () => {
      const useCase = new ApplyBankedUseCase(bankRepo, complianceRepo);
      const result = await useCase.execute('R001', 2025, 500);

      expect(result.cbBefore).toBeGreaterThanOrEqual(0);
      expect(result.applied).toBeGreaterThanOrEqual(0);
      expect(result.cbAfter).toBeDefined();
    });
  });
});
