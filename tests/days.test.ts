import { describe, expect, it } from 'vitest';
import { addDays, closing, easter, isClosed } from '../src/lib/days';
import * as o from '../src/lib/ops';
import { clean } from '../src/lib/store';
import { backupDue, months, removeTrip, runningOut } from '../src/lib/trips';
import type { State, Trip } from '../src/types';

const S = o.initialState;
const sundays = (year: number) =>
  Array.from({ length: 366 }, (_, i) => addDays(`${year}-01-01`, i)).filter((d) => d.startsWith(`${year}`) && new Date(d).getUTCDay() === 0);

describe('closed shops', () => {
  it('knows Easter', () => {
    expect([2024, 2025, 2026, 2027, 2038].map(easter)).toEqual(['2024-03-31', '2025-04-20', '2026-04-05', '2027-03-28', '2038-04-25']);
  });
  it('knows the published trading Sundays', () => {
    const open = (y: number) => sundays(y).filter((d) => !isClosed(d)).map((d) => d.slice(5));
    expect(open(2026)).toEqual(['01-25', '03-29', '04-26', '06-28', '08-30', '12-06', '12-13', '12-20']);
    expect(open(2027)).toEqual(['01-31', '03-21', '04-25', '06-27', '08-29', '12-05', '12-12', '12-19']);
  });
  it('is closed when the last Sunday of April is Easter', () => expect(isClosed('2038-04-25')).toBe(true));
  it('knows holidays that move', () => {
    expect(['2026-04-06', '2026-06-04', '2026-12-24'].map(isClosed)).toEqual([true, true, true]);
    expect(isClosed('2026-12-31')).toBe(false);
  });
  it('warns a day before', () => {
    expect(closing('2026-12-22')).toBeUndefined();
    expect(closing('2026-12-23')).toMatchObject({ when: 'tomorrow', last: '2026-12-27', days: 4 });
    expect(closing('2026-12-25')).toEqual({ when: 'today', opens: '2026-12-28' });
    expect(closing('2026-10-10')).toMatchObject({ days: 1, sunday: true, early: false });
    expect(closing('2026-11-10')).toMatchObject({ days: 1, sunday: false });
    expect(closing('2026-04-04')).toMatchObject({ days: 2, last: '2026-04-06', early: true });
    expect(closing('2026-12-19')).toBeUndefined(); // tomorrow is a trading Sunday
  });
});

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
  });
  it('reminds about the backup once a month', () => {
    const s = after(trip('2026-11-01', ['milk']));
    expect(backupDue(S(), '2026-12-23')).toBe(false);
    expect([backupDue(s, '2026-11-30'), backupDue(s, '2026-12-01')]).toEqual([false, true]);
    expect(backupDue({ ...s, backup: '2026-11-20' }, '2026-12-01')).toBe(false);
    expect([backupDue({ ...s, snooze: '2026-12-08' }, '2026-12-07'), backupDue({ ...s, snooze: '2026-12-08' }, '2026-12-08')]).toEqual([false, true]);
  });
  it('keeps the new fields', () => {
    const s: State = { ...S(), text: 'large', backup: '2026-12-01', snooze: '2026-12-08' };
    expect(clean(JSON.parse(JSON.stringify(s)))).toEqual(s);
  });
});

describe('a list from Przepisnik', () => {
  const needed = (s: State, text: string) => o.addNeeded(s, o.parseList(text).map((l) => o.resolve(s, l)));
  it('reads its lines', () => {
    const s = needed(S(), 'masło 50 g\nmleko 1500 ml\ncebula 3 szt.\nczosnek (4 ząbki)\nmąka pszenna 300 g (sprawdź w domu)');
    expect(s.items.map((i) => [i.productId, i.qty, i.note])).toEqual([
      ['butter', 1, undefined], ['milk', 2, undefined], ['onion', 500, '3 szt.'.replace('.', '')], ['garlic', 1, '4 ząbki'], ['x-maka-pszenna', 1, '300 g, sprawdź w domu'],
    ]);
  });
  it('never makes our list smaller or drops a note', () => {
    let s = o.patchItem(o.importList(S(), o.parseList('mleko 6, masło')), 'milk', { note: 'to zielone' });
    s = needed(s, 'mleko 250 ml (sprawdź w domu)\nmasło 600 g');
    expect(o.itemOf(s, 'milk')).toMatchObject({ qty: 6, note: 'to zielone, sprawdź w domu' });
    expect(o.itemOf(s, 'butter')?.qty).toBe(3);
    expect(needed(s, 'mleko 250 ml (sprawdź w domu)\nmasło 600 g')).toEqual(s); // sent twice
  });
});
