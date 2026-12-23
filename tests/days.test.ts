import { describe, expect, it } from 'vitest';
import { addDays, closing, easter, isClosed } from '../src/lib/days';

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
