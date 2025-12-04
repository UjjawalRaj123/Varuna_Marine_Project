// Route entity - represents a voyage route
export interface Route {
  id: string;
  routeId: string;
  vesselType: 'Container' | 'BulkCarrier' | 'Tanker' | 'RoRo' | 'Other';
  fuelType: 'HFO' | 'LNG' | 'MGO' | 'Biofuel' | 'Other';
  year: number;
  ghgIntensity: number; // gCO₂e/MJ
  fuelConsumption: number; // tonnes
  distance: number; // km
  totalEmissions: number; // tonnes
  isBaseline: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Compliance Balance calculation
export interface ComplianceBalance {
  shipId: string;
  year: number;
  targetIntensity: number; // gCO₂e/MJ
  actualIntensity: number; // gCO₂e/MJ
  cbGco2eq: number; // Compliance Balance in gCO₂eq
  energyInScope: number; // MJ
  createdAt: Date;
}

// Bank entry for surplus CB storage
export interface BankEntry {
  id: string;
  shipId: string;
  year: number;
  amountGco2eq: number;
  sourceYear: number;
  createdAt: Date;
}

// Pool for CB sharing
export interface Pool {
  id: string;
  year: number;
  createdAt: Date;
  updatedAt: Date;
}

// Pool member with allocation
export interface PoolMember {
  id: string;
  poolId: string;
  shipId: string;
  cbBefore: number;
  cbAfter: number;
  updatedAt: Date;
}

// Domain value object for comparison result
export interface ComparisonResult {
  routeId: string;
  baselineIntensity: number;
  comparisonIntensity: number;
  percentDiff: number;
  compliant: boolean;
}
