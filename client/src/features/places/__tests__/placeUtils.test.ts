import { describe, expect, it } from 'vitest';
import { computeOverall, formatPriceRange, isOpenNow } from '../placeUtils';

describe('isOpenNow', () => {
  it('returns false when openingHours is undefined', () => {
    expect(isOpenNow(undefined)).toBe(false);
  });

  it('handles normal daytime opening hours', () => {
    const hours = { open: '08:00', close: '22:00' };
    expect(isOpenNow(hours, new Date('2026-12-22T12:30:00'))).toBe(true);
    expect(isOpenNow(hours, new Date('2026-12-22T07:59:00'))).toBe(false);
    expect(isOpenNow(hours, new Date('2026-12-22T22:00:00'))).toBe(false);
  });

  it('handles overnight opening hours (e.g. 18:00 - 02:00)', () => {
    const hours = { open: '18:00', close: '02:00' };
    expect(isOpenNow(hours, new Date('2026-12-22T23:30:00'))).toBe(true);
    expect(isOpenNow(hours, new Date('2026-12-22T01:15:00'))).toBe(true);
    expect(isOpenNow(hours, new Date('2026-12-22T10:00:00'))).toBe(false);
  });

  it('treats equal open and close as 24/7 open', () => {
    expect(isOpenNow({ open: '00:00', close: '00:00' }, new Date('2026-12-22T03:00:00'))).toBe(true);
  });
});

describe('formatPriceRange', () => {
  it('formats min and max prices in Vietnamese format', () => {
    expect(formatPriceRange({ min: 30000, max: 55000 })).toBe('30.000đ – 55.000đ');
  });
});

describe('computeOverall', () => {
  it('computes average of 4 criteria rounded to 1 decimal', () => {
    expect(
      computeOverall({ taste: 5, price: 4, hygiene: 5, service: 5 })
    ).toBe(4.8);
    expect(
      computeOverall({ taste: 4, price: 4, hygiene: 4, service: 4 })
    ).toBe(4);
  });
});
