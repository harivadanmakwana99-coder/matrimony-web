import { describe, expect, it } from 'vitest';
import { cmToFeetInches, formatHeight, initials } from './format';

describe('format helpers', () => {
  it('converts cm to feet and inches', () => {
    expect(cmToFeetInches(170)).toEqual({ feet: 5, inches: 7 });
    expect(cmToFeetInches(152)).toEqual({ feet: 5, inches: 0 });
    expect(formatHeight(183)).toBe('6′ 0″ (183 cm)');
  });

  it('builds initials from any script', () => {
    expect(initials('Rahul Makwana')).toBe('RM');
    expect(initials('  priya  ')).toBe('P');
  });
});
