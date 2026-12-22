import { describe, expect, it } from 'vitest';
import { computeHaversineMeters } from '../services/routingService';

describe('computeHaversineMeters', () => {
  it('returns 0 for identical coordinates', () => {
    expect(computeHaversineMeters([21.005527, 105.843593], [21.005527, 105.843593])).toBe(0);
  });

  it('computes realistic distance from HUST Parabol Gate to Tran Dai Nghia (~380m)', () => {
    const hust: [number, number] = [21.005527, 105.843593];
    const kombo: [number, number] = [21.00219, 105.844616];
    const meters = computeHaversineMeters(hust, kombo);
    expect(meters).toBeGreaterThan(350);
    expect(meters).toBeLessThan(420);
  });
});
