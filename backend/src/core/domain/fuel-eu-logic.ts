// Fuel EU Maritime compliance formulas and constants
export const FUEL_EU_CONSTANTS = {
  TARGET_INTENSITY_2025: 89.3368, // gCO₂e/MJ - 2% below 91.16
  BASELINE_INTENSITY: 91.16, // gCO₂e/MJ
  ENERGY_CONVERSION_FACTOR: 41000, // MJ/tonne (for fuel to energy)
} as const;

// Calculate energy in scope from fuel consumption
export function calculateEnergyInScope(fuelConsumption: number): number {
  return fuelConsumption * FUEL_EU_CONSTANTS.ENERGY_CONVERSION_FACTOR;
}

// Calculate compliance balance
export function calculateComplianceBalance(
  actualIntensity: number,
  targetIntensity: number,
  energyInScope: number
): number {
  return (targetIntensity - actualIntensity) * energyInScope;
}

// Calculate percentage difference
export function calculatePercentDifference(baseline: number, comparison: number): number {
  return ((comparison / baseline) - 1) * 100;
}

// Check if route is compliant with target
export function isCompliant(ghgIntensity: number, targetIntensity: number): boolean {
  return ghgIntensity <= targetIntensity;
}

// Validate pool sum
export function isPoolValid(sumAdjustedCB: number): boolean {
  return sumAdjustedCB >= 0;
}
