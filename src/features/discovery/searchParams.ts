import { LIMITS, searchProfilesSchema, type SearchProfilesQuery } from '@/shared';

/** Filter fields (everything except paging/sort) in display order. */
export const FILTER_KEYS = [
  'ageMin',
  'ageMax',
  'heightMin',
  'heightMax',
  'city',
  'state',
  'education',
  'profession',
  'maritalStatus',
  'motherTongue',
  'religion',
  'gol',
  'community',
] as const;
export type FilterKey = (typeof FILTER_KEYS)[number];

export type SearchState = Omit<SearchProfilesQuery, 'pageSize'>;

const shape = searchProfilesSchema.shape;

/**
 * URL → validated search state. Each param is validated on its own so one bad
 * value (e.g. hand-edited URL) is dropped instead of breaking the whole search.
 */
export function parseSearchParams(params: URLSearchParams): SearchState {
  const out: Record<string, unknown> = {};
  for (const key of [...FILTER_KEYS, 'page', 'sort'] as const) {
    const raw = params.get(key);
    const r = shape[key].safeParse(raw === null || raw === '' ? undefined : raw);
    if (r.success && r.data !== undefined) out[key] = r.data;
  }
  out.page ??= 1;
  out.sort ??= 'newest';
  return out as SearchState;
}

/** Search state → URL params, omitting defaults and empty values. */
export function toSearchParams(state: Partial<SearchState>): URLSearchParams {
  const p = new URLSearchParams();
  for (const key of FILTER_KEYS) {
    const v = state[key];
    if (v !== undefined && v !== null && v !== '') p.set(key, String(v));
  }
  if (state.sort && state.sort !== 'newest') p.set('sort', state.sort);
  if (state.page && state.page > 1) p.set('page', String(state.page));
  return p;
}

export const activeFilterCount = (state: Partial<SearchState>) =>
  FILTER_KEYS.filter((k) => state[k] !== undefined && state[k] !== '').length;

export const toApiQuery = (state: SearchState) => ({ ...state, pageSize: LIMITS.pageSize.default });
