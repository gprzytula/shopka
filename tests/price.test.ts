import { describe, expect, it } from 'vitest';
import { activePromo, cost, endsSoon, lowest, missingForPromo, perUnit, promoUnitPrice, remember, setPrice } from '../src/lib/price';
import type { Product, Promo } from '../src/types';

const D = '2026-12-23';
const make = (price?: number, promo?: Promo, more: Partial<Product> = {}): Product =>
  ({ id: 'x-a', name: 'A', section: 'other', sold: 'pcs', history: [], price, promo, ...more });
const total = (p: Product, n: number) => cost(p, n, D)?.total;

describe('cost', () => {
  it('counts the normal price', () => {
    expect(cost(make(749), 2, D)).toEqual({ total: 1498, saved: 0, promo: false });
    expect(cost(make(), 2, D)).toBeUndefined();
    expect(total(make(1000, undefined, { sold: 'weight' }), 350)).toBe(350);
  });
  it('lower price, with an end date', () => {
    const p = make(749, { kind: 'price', price: 499, until: D });
    expect(cost(p, 2, D)).toEqual({ total: 998, saved: 500, promo: true });
    expect(cost(p, 2, '2026-12-24')?.total).toBe(1498);
    expect(cost(make(undefined, { kind: 'price', price: 499 }), 1, D)).toEqual({ total: 499, saved: 0, promo: true });
  });
  it('lower price from N pieces', () => {
    const p = make(500, { kind: 'price', price: 333, min: 3 });
    expect([1, 2, 3, 4].map((n) => total(p, n))).toEqual([500, 1000, 999, 1332]);
    expect([1, 3].map((n) => missingForPromo(p, n, D))).toEqual([2, 0]);
  });
  it('N + M free', () => {
    const one = make(500, { kind: 'free', buy: 1, free: 1 });
    expect([1, 2, 3, 4].map((n) => total(one, n))).toEqual([500, 500, 1000, 1000]);
    const two = make(500, { kind: 'free', buy: 2, free: 1 });
    expect([1, 2, 3, 4, 6].map((n) => total(two, n))).toEqual([500, 1000, 1000, 1500, 2000]);
    expect([1, 2, 3].map((n) => missingForPromo(two, n, D))).toEqual([0, 1, 0]);
    expect(promoUnitPrice(one, D)).toBe(250);
  });
  it('second one cheaper', () => {
    const p = make(1000, { kind: 'second', percent: 50 });
    expect([1, 2, 3].map((n) => total(p, n))).toEqual([1000, 1500, 2500]);
    expect(promoUnitPrice(p, D)).toBe(750);
  });
  it('ignores a promotion that is unfinished or dearer', () => {
    expect(activePromo(make(500, { kind: 'free' }), D)).toBeUndefined();
    expect(activePromo(make(undefined, { kind: 'second', percent: 50 }), D)).toBeUndefined();
    expect(cost(make(500, { kind: 'price', price: 600 }), 1, D)).toEqual({ total: 500, saved: 0, promo: false });
  });
});

it('says when a promotion is about to end', () => {
  const ends = (until?: string, today = D) => endsSoon(make(749, { kind: 'price', price: 499, until }), today);
  expect([ends('2026-12-22'), ends(D), ends('2026-12-24'), ends('2026-12-25'), ends()]).toEqual([undefined, 'today', 'tomorrow', undefined, undefined]);
  expect(ends('2027-01-01', '2026-12-31')).toBe('tomorrow');
  expect(ends('2026-03-30', '2026-03-29')).toBe('tomorrow'); // the clocks change
  expect(endsSoon(make(749), D)).toBeUndefined();
});

it('sets and clears the normal price', () => {
  const p = setPrice(make(), 499, D);
  expect(p).toMatchObject({ price: 499, history: [{ date: D, price: 499, promo: false }] });
  const none = setPrice(p, undefined, D);
  expect(none.history).toEqual([]);
  expect('price' in none).toBe(false);
});

it('price per kg', () => {
  expect(perUnit(make(499, undefined, { pack: { qty: 200, unit: 'g' } }), 499)).toEqual({ price: 2495, unit: 'kg' });
  expect(perUnit(make(499), 499)).toBeUndefined();
});

it('history keeps one point a day and only changes', () => {
  let p = remember(make(), 400, false, '2026-12-01');
  p = remember(p, 4, false, D);
  p = remember(p, 499, false, D);
  p = remember(p, 499, false, '2026-12-24');
  expect(p.history.map((h) => h.price)).toEqual([400, 499]);
  p = remember({ ...p, promo: { kind: 'price', price: 299 } }, 299, true, D);
  expect(lowest(p, D)).toEqual({ price: 299, date: D, now: true });
  expect(lowest({ ...p, history: p.history.filter((h) => h.date === D) }, D)).toBeUndefined();
});
