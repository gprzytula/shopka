import type { Product, State, Trip } from '../types';
import { daysBetween } from './days';
import { itemOf } from './ops';

/* What the saved trips tell us. */

export interface Month { month: string; total: number; saved: number; unpriced: number; trips: Trip[] }

export const unpricedIn = (trip: Trip): number => trip.items.filter((i) => i.paid === undefined).length;

/** Spending by month, newest first. */
export function months(trips: Trip[]): Month[] {
  const all = new Map<string, Month>();
  for (const trip of [...trips].reverse().sort((a, b) => b.date.localeCompare(a.date))) {
    const month = trip.date.slice(0, 7);
    const m = all.get(month) ?? { month, total: 0, saved: 0, unpriced: 0, trips: [] };
    all.set(month, { month, total: m.total + trip.total, saved: m.saved + trip.saved, unpriced: m.unpriced + unpricedIn(trip), trips: [...m.trips, trip] });
  }
  return [...all.values()];
}

export const removeTrip = (s: State, trip: Trip): State => ({ ...s, trips: s.trips.filter((x) => x !== trip) });

/**
 * Things usually bought again by now: bought on at least three days, and longer ago than the usual (median) gap.
 * After three such gaps we stop asking: it is probably not bought any more.
 */
// ponytail: the bought amount is ignored; count days per piece if big stocks give wrong hints
export function runningOut(s: State, today: string, limit = 4): Product[] {
  const days = new Map<string, Set<string>>();
  for (const trip of s.trips) {
    for (const { productId } of trip.items) days.set(productId, (days.get(productId) ?? new Set()).add(trip.date));
  }
  return [...days].flatMap(([id, set]) => {
    const p = Object.hasOwn(s.products, id) ? s.products[id] : undefined;
    if (!p || set.size < 3 || itemOf(s, id)) return [];
    const dates = [...set].sort();
    const gaps = dates.slice(1).map((d, i) => daysBetween(dates[i], d)).sort((a, b) => a - b);
    const usual = gaps[Math.floor(gaps.length / 2)];
    const late = daysBetween(dates.at(-1)!, today) / usual;
    return late > 1 && late <= 3 ? [{ p, late }] : [];
  }).sort((a, b) => b.late - a.late).slice(0, limit).map((x) => x.p);
}

export const BACKUP_DAYS = 30;
/** Is it a month since the last backup, or since the first trip when there was none? */
export function backupDue(s: State, today: string): boolean {
  if (s.snooze && s.snooze > today) return false;
  const since = s.backup ?? s.trips[0]?.date;
  return !!since && daysBetween(since, today) >= BACKUP_DAYS;
}
