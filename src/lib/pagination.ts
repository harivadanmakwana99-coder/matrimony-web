export type PageItem = number | 'ellipsis';

export function pageCount(total: number, pageSize: number): number {
  if (pageSize <= 0) return 1;
  return Math.max(1, Math.ceil(total / pageSize));
}

/**
 * Compact page list for a pager: always first and last, the current page with
 * `siblings` on each side, and ellipses for gaps, e.g. [1, 'ellipsis', 4, 5, 6, 'ellipsis', 10].
 */
export function pageWindow(current: number, totalPages: number, siblings = 1): PageItem[] {
  if (totalPages <= 1) return [1];
  const cur = Math.min(Math.max(1, current), totalPages);
  const start = Math.max(2, cur - siblings);
  const end = Math.min(totalPages - 1, cur + siblings);
  const items: PageItem[] = [1];
  if (start > 2) items.push(start === 3 ? 2 : 'ellipsis');
  for (let p = start; p <= end; p++) items.push(p);
  if (end < totalPages - 1) items.push(end === totalPages - 2 ? totalPages - 1 : 'ellipsis');
  items.push(totalPages);
  return items;
}
