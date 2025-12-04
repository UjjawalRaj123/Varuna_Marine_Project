// Use cases for Fuel EU logic
import { IComplianceRepository, IBankRepository, IPoolRepository, IRouteRepository } from '../ports/repositories';
import { 
  calculateComplianceBalance, 
  calculateEnergyInScope,
  isPoolValid,
  FUEL_EU_CONSTANTS 
} from '../domain/fuel-eu-logic';
import { ComplianceBalance, BankEntry, PoolMember } from '../domain/entities';

export class ComputeComplianceBalanceUseCase {
  constructor(private complianceRepo: IComplianceRepository, private routeRepo: IRouteRepository) {}

  async execute(shipId: string, year: number): Promise<ComplianceBalance> {
    // Get or compute CB for a ship in a given year
    const existing = await this.complianceRepo.getComplianceBalance(shipId, year);
    if (existing) return existing;

    // Compute from routes (simplified: use first matching route)
    const routes = await this.routeRepo.getAllRoutes();
    const route = routes.find(r => r.routeId === shipId && r.year === year);
    
    if (!route) {
      throw new Error(`No route found for ship ${shipId} in year ${year}`);
    }

    const energyInScope = calculateEnergyInScope(route.fuelConsumption);
    const cbGco2eq = calculateComplianceBalance(
      FUEL_EU_CONSTANTS.TARGET_INTENSITY_2025,
      route.ghgIntensity,
      energyInScope
    );

    return this.complianceRepo.createComplianceBalance({
      shipId,
      year,
      targetIntensity: FUEL_EU_CONSTANTS.TARGET_INTENSITY_2025,
      actualIntensity: route.ghgIntensity,
      cbGco2eq,
      energyInScope,
    });
  }
}

export class BankSurplusUseCase {
  constructor(private bankRepo: IBankRepository, private complianceRepo: IComplianceRepository) {}

  async execute(shipId: string, year: number, sourceYear: number): Promise<BankEntry> {
    const cb = await this.complianceRepo.getComplianceBalance(shipId, sourceYear);
    if (!cb || cb.cbGco2eq <= 0) {
      throw new Error('No positive CB to bank');
    }

    return this.bankRepo.bankSurplus(shipId, year, cb.cbGco2eq, sourceYear);
  }
}

export class ApplyBankedUseCase {
  constructor(private bankRepo: IBankRepository, private complianceRepo: IComplianceRepository) {}

  async execute(shipId: string, year: number, amount: number): Promise<{
    cbBefore: number;
    applied: number;
    cbAfter: number;
  }> {
    const cbBefore = await this.complianceRepo.getAdjustedCB(shipId, year);
    const { applied } = await this.bankRepo.applyBanked(shipId, year, amount);
    const cbAfter = await this.complianceRepo.getAdjustedCB(shipId, year);

    return { cbBefore, applied, cbAfter };
  }
}

export class CreatePoolUseCase {
  constructor(private poolRepo: IPoolRepository, private complianceRepo: IComplianceRepository) {}

  async execute(year: number, shipIds: string[]): Promise<{
    poolId: string;
    members: Array<{ shipId: string; cbBefore: number; cbAfter: number }>;
  }> {
    // Fetch all CBs before pooling
    const cbsBeforeMap = new Map<string, number>();
    for (const shipId of shipIds) {
      const cb = await this.complianceRepo.getAdjustedCB(shipId, year);
      cbsBeforeMap.set(shipId, cb);
    }

    // Check pool validity
    let poolSum = 0;
    for (const cb of cbsBeforeMap.values()) {
      poolSum += cb;
    }
    if (!isPoolValid(poolSum)) {
      throw new Error('Pool sum must be >= 0');
    }

    // Greedy allocation: surplus ships help deficit ships
    const pool = await this.poolRepo.createPool({ year });
    
    // Sort members by CB descending
    const sorted = Array.from(cbsBeforeMap.entries()).sort((a, b) => b[1] - a[1]);
    
    const members: Omit<PoolMember, 'id' | 'updatedAt'>[] = sorted.map(([shipId, cbBefore]) => ({
      poolId: pool.id,
      shipId,
      cbBefore,
      cbAfter: cbBefore, // Simplified: no transfer logic for now
    }));

    const created = await this.poolRepo.createPoolMembers(members);
    
    return {
      poolId: pool.id,
      members: created.map(m => ({
        shipId: m.shipId,
        cbBefore: m.cbBefore,
        cbAfter: m.cbAfter,
      })),
    };
  }
}
