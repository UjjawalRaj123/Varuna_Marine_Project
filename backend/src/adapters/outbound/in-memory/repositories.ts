import { v4 as uuidv4 } from 'uuid';
import {
  IRouteRepository,
  IComplianceRepository,
  IBankRepository,
  IPoolRepository,
} from '../../../core/ports/repositories';
import {
  Route,
  ComplianceBalance,
  BankEntry,
  Pool,
  PoolMember,
} from '../../../core/domain/entities';
import {
  FUEL_EU_CONSTANTS,
  calculateComplianceBalance,
  calculateEnergyInScope,
} from '../../../core/domain/fuel-eu-logic';

// In-memory data stores
let routesStore: Route[] = [];
let complianceStore: ComplianceBalance[] = [];
let bankStore: BankEntry[] = [];
let poolsStore: Pool[] = [];
let poolMembersStore: PoolMember[] = [];

// Initialize with sample data
export function initializeInMemoryData(): void {
  routesStore = [
    {
      id: uuidv4(),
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
    {
      id: uuidv4(),
      routeId: 'R002',
      vesselType: 'BulkCarrier',
      fuelType: 'LNG',
      year: 2024,
      ghgIntensity: 88.0,
      fuelConsumption: 4800,
      distance: 11500,
      totalEmissions: 4200,
      isBaseline: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: uuidv4(),
      routeId: 'R003',
      vesselType: 'Tanker',
      fuelType: 'MGO',
      year: 2024,
      ghgIntensity: 93.5,
      fuelConsumption: 5100,
      distance: 12500,
      totalEmissions: 4700,
      isBaseline: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: uuidv4(),
      routeId: 'R004',
      vesselType: 'RoRo',
      fuelType: 'HFO',
      year: 2025,
      ghgIntensity: 89.2,
      fuelConsumption: 4900,
      distance: 11800,
      totalEmissions: 4300,
      isBaseline: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: uuidv4(),
      routeId: 'R005',
      vesselType: 'Container',
      fuelType: 'LNG',
      year: 2025,
      ghgIntensity: 90.5,
      fuelConsumption: 4950,
      distance: 11900,
      totalEmissions: 4400,
      isBaseline: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];
}

export class InMemoryRouteRepository implements IRouteRepository {
  async getAllRoutes(): Promise<Route[]> {
    return routesStore.map(r => ({ ...r }));
  }

  async getRouteById(id: string): Promise<Route | null> {
    const route = routesStore.find(r => r.id === id);
    return route ? { ...route } : null;
  }

  async setBaseline(routeId: string, isBaseline: boolean): Promise<Route> {
    const route = routesStore.find(r => r.routeId === routeId);
    if (!route) throw new Error('Route not found');

    routesStore.forEach(r => {
      if (r.year === route.year && r.routeId !== routeId) {
        r.isBaseline = false;
      }
    });

    route.isBaseline = isBaseline;
    route.updatedAt = new Date();
    return { ...route };
  }

  async createRoute(route: Omit<Route, 'id' | 'createdAt' | 'updatedAt'>): Promise<Route> {
    const newRoute: Route = {
      ...route,
      id: uuidv4(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    routesStore.push(newRoute);
    return { ...newRoute };
  }
}

export class InMemoryComplianceRepository implements IComplianceRepository {
  async getComplianceBalance(shipId: string, year: number): Promise<ComplianceBalance | null> {
    const existing = complianceStore.find(c => c.shipId === shipId && c.year === year);
    if (existing) return existing;
    return null;
  }

  async createComplianceBalance(balance: Omit<ComplianceBalance, 'createdAt'>): Promise<ComplianceBalance> {
    const newBalance: ComplianceBalance = {
      ...balance,
      createdAt: new Date(),
    };
    complianceStore.push(newBalance);
    return newBalance;
  }

  async getAdjustedCB(shipId: string, year: number): Promise<number> {
    const cb = await this.getComplianceBalance(shipId, year);
    if (!cb) {
      const route = routesStore.find(r => r.routeId === shipId && r.year === year);
      if (!route) throw new Error(`Route ${shipId} not found for year ${year}`);

      const energyInScope = calculateEnergyInScope(route.fuelConsumption);
      const cbValue = calculateComplianceBalance(
        FUEL_EU_CONSTANTS.TARGET_INTENSITY_2025,
        route.ghgIntensity,
        energyInScope
      );

      const balance = await this.createComplianceBalance({
        shipId,
        year,
        targetIntensity: FUEL_EU_CONSTANTS.TARGET_INTENSITY_2025,
        actualIntensity: route.ghgIntensity,
        cbGco2eq: cbValue,
        energyInScope,
      });

      return balance.cbGco2eq;
    }

    const banked = bankStore
      .filter(b => b.shipId === shipId && b.year === year)
      .reduce((sum, b) => sum + b.amountGco2eq, 0);

    return cb.cbGco2eq + banked;
  }
}

export class InMemoryBankRepository implements IBankRepository {
  async getBankRecords(shipId: string, year: number): Promise<BankEntry[]> {
    return bankStore.filter(b => b.shipId === shipId && b.year === year).map(b => ({ ...b }));
  }

  async getAvailableBanked(shipId: string, year: number): Promise<number> {
    return bankStore
      .filter(b => b.shipId === shipId && b.year === year)
      .reduce((sum, b) => sum + b.amountGco2eq, 0);
  }

  async bankSurplus(shipId: string, year: number, amount: number, sourceYear: number): Promise<BankEntry> {
    if (amount <= 0) throw new Error('Can only bank positive amounts');

    const entry: BankEntry = {
      id: uuidv4(),
      shipId,
      year,
      amountGco2eq: amount,
      sourceYear,
      createdAt: new Date(),
    };

    bankStore.push(entry);
    return { ...entry };
  }

  async applyBanked(shipId: string, year: number, amount: number): Promise<{ applied: number; remaining: number }> {
    const available = await this.getAvailableBanked(shipId, year);
    if (amount > available) {
      throw new Error(`Not enough banked balance. Available: ${available}, Requested: ${amount}`);
    }

    let remaining = amount;
    let applied = 0;

    for (const entry of bankStore.filter(b => b.shipId === shipId && b.year === year)) {
      if (remaining <= 0) break;

      const toApply = Math.min(remaining, entry.amountGco2eq);
      entry.amountGco2eq -= toApply;
      applied += toApply;
      remaining -= toApply;

      if (entry.amountGco2eq === 0) {
        const idx = bankStore.indexOf(entry);
        if (idx > -1) bankStore.splice(idx, 1);
      }
    }

    return { applied, remaining };
  }
}

export class InMemoryPoolRepository implements IPoolRepository {
  async createPool(pool: Omit<Pool, 'id' | 'createdAt' | 'updatedAt'>): Promise<Pool> {
    const newPool: Pool = {
      ...pool,
      id: uuidv4(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    poolsStore.push(newPool);
    return { ...newPool };
  }

  async getPoolMembers(poolId: string): Promise<PoolMember[]> {
    return poolMembersStore.filter(m => m.poolId === poolId).map(m => ({ ...m }));
  }

  async createPoolMembers(members: Omit<PoolMember, 'id' | 'updatedAt'>[]): Promise<PoolMember[]> {
    const newMembers: PoolMember[] = members.map(m => ({
      ...m,
      id: uuidv4(),
      updatedAt: new Date(),
    }));
    poolMembersStore.push(...newMembers);
    return newMembers.map(m => ({ ...m }));
  }
}
