import { describe, expect, it } from 'vitest';
import { activeFilterCount, parseSearchParams, toSearchParams } from './searchParams';

describe('search URL state', () => {
  it('parses valid params and applies defaults', () => {
    const s = parseSearchParams(new URLSearchParams('ageMin=25&ageMax=30&city=Surat&religion=HINDU&page=2'));
    expect(s).toEqual({ ageMin: 25, ageMax: 30, city: 'Surat', religion: 'HINDU', page: 2, sort: 'newest' });
  });

  it('drops invalid values instead of failing the whole search', () => {
    const s = parseSearchParams(new URLSearchParams('ageMin=5&religion=NOPE&sort=weird&page=-1&state=Gujarat'));
    expect(s).toEqual({ state: 'Gujarat', page: 1, sort: 'newest' });
  });

  it('round-trips, omitting defaults and empty values', () => {
    const p = toSearchParams({ ageMin: 21, city: '', sort: 'newest', page: 1, education: 'MASTERS' });
    expect(p.toString()).toBe('ageMin=21&education=MASTERS');
    expect(toSearchParams({ sort: 'ageAsc', page: 3 }).toString()).toBe('sort=ageAsc&page=3');
  });

  it('counts active filters only', () => {
    expect(activeFilterCount({ ageMin: 21, city: 'Rajkot', page: 4, sort: 'ageDesc' })).toBe(2);
  });
});
