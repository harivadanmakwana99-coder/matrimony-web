import { describe, expect, it } from 'vitest';
import { pageCount, pageWindow } from './pagination';

describe('pagination helpers', () => {
  it('computes page count with a minimum of 1', () => {
    expect(pageCount(0, 12)).toBe(1);
    expect(pageCount(12, 12)).toBe(1);
    expect(pageCount(13, 12)).toBe(2);
  });

  it('returns every page when there are few', () => {
    expect(pageWindow(1, 1)).toEqual([1]);
    expect(pageWindow(2, 5)).toEqual([1, 2, 3, 4, 5]);
  });

  it('collapses gaps with ellipses around the current page', () => {
    expect(pageWindow(5, 10)).toEqual([1, 'ellipsis', 4, 5, 6, 'ellipsis', 10]);
    expect(pageWindow(1, 10)).toEqual([1, 2, 'ellipsis', 10]);
    expect(pageWindow(10, 10)).toEqual([1, 'ellipsis', 9, 10]);
  });

  it('clamps an out-of-range current page', () => {
    expect(pageWindow(99, 3)).toEqual([1, 2, 3]);
  });
});
