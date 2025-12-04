// Inbound ports (interfaces that HTTP adapters implement)
import { Route, ComplianceBalance, BankEntry, Pool, PoolMember, ComparisonResult } from '../domain/entities';

export interface IRouteRepository {
  getAllRoutes(): Promise<Route[]>;
  getRouteById(id: string): Promise<Route | null>;
  setBaseline(routeId: string, isBaseline: boolean): Promise<Route>;
  createRoute(route: Omit<Route, 'id' | 'createdAt' | 'updatedAt'>): Promise<Route>;
}

export interface IComplianceRepository {
  getComplianceBalance(shipId: string, year: number): Promise<ComplianceBalance | null>;
  createComplianceBalance(balance: Omit<ComplianceBalance, 'createdAt'>): Promise<ComplianceBalance>;
  getAdjustedCB(shipId: string, year: number): Promise<number>;
}

export interface IBankRepository {
  getBankRecords(shipId: string, year: number): Promise<BankEntry[]>;
  getAvailableBanked(shipId: string, year: number): Promise<number>;
  bankSurplus(shipId: string, year: number, amount: number, sourceYear: number): Promise<BankEntry>;
  applyBanked(shipId: string, year: number, amount: number): Promise<{ applied: number; remaining: number }>;
}

export interface IPoolRepository {
  createPool(pool: Omit<Pool, 'id' | 'createdAt' | 'updatedAt'>): Promise<Pool>;
  getPoolMembers(poolId: string): Promise<PoolMember[]>;
  createPoolMembers(members: Omit<PoolMember, 'id' | 'updatedAt'>[]): Promise<PoolMember[]>;
}

// Outbound ports (interfaces that use-cases call)
export interface IRouteService {
  getAllRoutes(): Promise<Route[]>;
  getComparison(targetYear: number): Promise<ComparisonResult[]>;
  setBaseline(routeId: string): Promise<Route>;
}

export interface IComplianceService {
  computeComplianceBalance(shipId: string, year: number): Promise<ComplianceBalance>;
  getAdjustedCB(shipId: string, year: number): Promise<number>;
}

export interface IBankingService {
  bankSurplus(shipId: string, year: number, cbValue: number): Promise<BankEntry>;
  applyBanked(shipId: string, deficitYear: number, amount: number): Promise<{ applied: number; remaining: number; cbAfter: number }>;
}

export interface IPoolingService {
  createPool(year: number, shipIds: string[]): Promise<{ poolId: string; members: Array<{ shipId: string; cbAfter: number }> }>;
}
