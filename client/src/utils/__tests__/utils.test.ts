import { describe, expect, it } from 'vitest';
import { formatCurrency } from '../formatCurrency';
import { formatDate, formatTimeAgo } from '../formatDate';
import { isObjectId } from '../isObjectId';

describe('formatCurrency', () => {
  it('formats valid numbers in VND', () => {
    const res = formatCurrency(45000);
    expect(res).toContain('45.000');
    expect(res).toContain('₫');
  });

  it('returns 0 ₫ for NaN', () => {
    expect(formatCurrency(Number.NaN)).toBe('0 ₫');
  });
});

describe('formatDate & formatTimeAgo', () => {
  it('returns "Vừa xong" for timestamps under 60 seconds ago', () => {
    const now = new Date(Date.now() - 15 * 1000);
    expect(formatTimeAgo(now)).toBe('Vừa xong');
  });

  it('returns minutes/hours/days ago accurately', () => {
    expect(formatTimeAgo(new Date(Date.now() - 5 * 60 * 1000))).toBe('5 phút trước');
    expect(formatTimeAgo(new Date(Date.now() - 3 * 3600 * 1000))).toBe('3 giờ trước');
    expect(formatTimeAgo(new Date(Date.now() - 2 * 86400 * 1000))).toBe('2 ngày trước');
  });

  it('formats date as dd/MM/yyyy for older dates', () => {
    const d = new Date('2026-05-09T10:00:00.000Z');
    expect(formatDate(d)).toMatch(/09\/05\/2026/);
  });
});

describe('isObjectId', () => {
  it('accepts valid 24-char hex ObjectId', () => {
    expect(isObjectId('507f1f77bcf86cd799439011')).toBe(true);
    expect(isObjectId('ABCDEF0123456789abcdef01')).toBe(true);
  });

  it('rejects mock ids, empty, or invalid strings', () => {
    expect(isObjectId('place_01')).toBe(false);
    expect(isObjectId('123')).toBe(false);
    expect(isObjectId('')).toBe(false);
    expect(isObjectId(null)).toBe(false);
    expect(isObjectId(undefined)).toBe(false);
  });
});
