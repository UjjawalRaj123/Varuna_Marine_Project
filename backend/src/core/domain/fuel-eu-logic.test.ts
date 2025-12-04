import { calculateComplianceBalance, calculateEnergyInScope, calculatePercentDifference, isCompliant, FUEL_EU_CONSTANTS } from '../core/domain/fuel-eu-logic';

describe('Fuel EU Logic', () => {
  describe('calculateEnergyInScope', () => {
    it('should calculate energy in scope correctly', () => {
      const fuelConsumption = 5000; // tonnes
      const expected = 5000 * 41000; // 205,000,000 MJ
      expect(calculateEnergyInScope(fuelConsumption)).toBe(expected);
    });
  });

  describe('calculateComplianceBalance', () => {
    it('should calculate positive CB for compliant routes', () => {
      const actual = 88.0;
      const target = 89.3368;
      const energy = 100000;
      const cb = calculateComplianceBalance(actual, target, energy);
      expect(cb).toBeGreaterThan(0);
    });

    it('should calculate negative CB for non-compliant routes', () => {
      const actual = 93.5;
      const target = 89.3368;
      const energy = 100000;
      const cb = calculateComplianceBalance(actual, target, energy);
      expect(cb).toBeLessThan(0);
    });
  });

  describe('calculatePercentDifference', () => {
    it('should calculate percentage difference correctly', () => {
      const baseline = 91.0;
      const comparison = 88.0;
      const diff = calculatePercentDifference(baseline, comparison);
      expect(diff).toBeCloseTo(-3.297, 2);
    });
  });

  describe('isCompliant', () => {
    it('should return true for compliant intensities', () => {
      expect(isCompliant(88.0, FUEL_EU_CONSTANTS.TARGET_INTENSITY_2025)).toBe(true);
    });

    it('should return false for non-compliant intensities', () => {
      expect(isCompliant(93.5, FUEL_EU_CONSTANTS.TARGET_INTENSITY_2025)).toBe(false);
    });
  });
});
