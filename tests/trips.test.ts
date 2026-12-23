import { describe, expect, it } from 'vitest';
import * as o from '../src/lib/ops';
import { backupDue, months, removeTrip, runningOut } from '../src/lib/trips';
import type { State, Trip } from '../src/types';

const S = o.initialState;
const trip = (date: string, ids: string[], total = 0): Trip =>
  ({ date, total, saved: 0, items: ids.map((productId) => ({ productId, qty: 1, ...(total && { paid: total }) })) });
const after = (...trips: Trip[]): State => ({ ...S(), trips });

describe('saved trips', () => {
  it('adds up months, newest first', () => {
    const s = after(trip('2026-11-30', ['milk'], 400), trip('2026-12-01', ['milk'], 500), trip('2026-12-05', ['milk', 'bread']));
    expect(months(s.trips).map((m) => [m.month, m.total, m.unpriced, m.trips.length])).toEqual([['2026-12', 500, 2, 2], ['2026-11', 400, 0, 1]]);
    expect(removeTrip(s, s.trips[1]).trips.map((x) => x.date)).toEqual(['2026-11-30', '2026-12-05']);
  });
  it('notices what usually runs out', () => {
    const s = after(...['2026-12-01', '2026-12-06', '2026-12-11'].map((d) => trip(d, ['milk'])), trip('2026-12-11', ['bread']));
    const on = (day: string, st = s) => runningOut(st, day).map((p) => p.id);
    expect(on('2026-12-16')).toEqual([]);
    expect(on('2026-12-17')).toEqual(['milk']);
    expect(on('2026-12-27')).toEqual([]); // long ago: probably not bought any more
    expect(on('2026-12-17', o.toggleTile(s, 'milk'))).toEqual([]);
    expect(on('2026-12-17', after(...s.trips.slice(1)))).toEqual([]);
    expect(on('2026-12-17', after(...s.trips.map((x) => trip(x.date, ['constructor']))))).toEqual([]); // from a broken backup
  });
  it('reminds about the backup once a month', () => {
    const s = after(trip('2026-11-01', ['milk']));
    expect(backupDue(S(), '2026-12-23')).toBe(false);
    expect([backupDue(s, '2026-11-30'), backupDue(s, '2026-12-01')]).toEqual([false, true]);
    expect(backupDue({ ...s, backup: '2026-11-20' }, '2026-12-01')).toBe(false);
    expect([backupDue({ ...s, snooze: '2026-12-08' }, '2026-12-07'), backupDue({ ...s, snooze: '2026-12-08' }, '2026-12-08')]).toEqual([false, true]);
  });
});
