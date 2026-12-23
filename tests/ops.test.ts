import { describe, expect, it } from 'vitest';
import { BY_ID, CATALOG } from '../src/lib/catalog';
import * as o from '../src/lib/ops';
import { fitAmount, parsePrice, parseTyped } from '../src/lib/parse';
import { clean, readBackup } from '../src/lib/store';

const D = '2026-12-23';
const S = o.initialState;
const add = (s: ReturnType<typeof S>, text: string) => o.importList(s, o.parseList(text));

describe('typing', () => {
  it('splits name and amount', () => {
    expect(parseTyped('mleko 2')).toMatchObject({ name: 'mleko', amount: { n: 2, unit: 'pcs' } });
    expect(parseTyped('ser 300 g')).toMatchObject({ name: 'ser', amount: { n: 300, unit: 'g' } });
    expect(parseTyped('ziemniaki 1,5kg')).toMatchObject({ name: 'ziemniaki', amount: { n: 1500, unit: 'g' } });
    expect(parseTyped('Masło x3')).toMatchObject({ name: 'Masło', amount: { n: 3 } });
    expect(parseTyped('2x masło')).toMatchObject({ name: 'masło', amount: { n: 2 } });
    expect(parseTyped('500 g pomidorów')).toMatchObject({ name: 'pomidorów', amount: { n: 500 } });
    expect(parseTyped('chleb (krojony)')).toEqual({ name: 'chleb', note: 'krojony' });
  });
  it('leaves names with numbers alone', () => {
    for (const t of ['mleko 3,2%', 'mleko 3,2', '7up', 'śmietana 18%']) expect(parseTyped(t)).toEqual({ name: t });
  });
  it('fits the amount to the product', () => {
    expect(fitAmount({ sold: 'pcs', pack: { qty: 1000, unit: 'ml' } }, { n: 2000, unit: 'ml', raw: '2 l' })).toEqual({ qty: 2 });
    expect(fitAmount({ sold: 'pcs' }, { n: 300, unit: 'g', raw: '300 g' })).toEqual({ note: '300 g' });
    expect(fitAmount({ sold: 'weight' }, { n: 3, unit: 'pcs', raw: '3 szt' })).toEqual({ note: '3 szt' });
  });
  it('reads prices', () => {
    expect(['4,99', '4.9 zł', '5', '', '0', 'abc', '1,999'].map(parsePrice)).toEqual([499, 490, 500, undefined, undefined, undefined, undefined]);
  });
});

describe('products', () => {
  it('catalog is sound', () => {
    expect(BY_ID.size).toBe(CATALOG.length);
    for (const c of CATALOG) expect(c.pl && c.en && c.emoji, c.id).toBeTruthy();
    const names = CATALOG.map((c) => c.pl.toLowerCase());
    expect(new Set(names).size).toBe(names.length);
  });
  it('searches without accents', () => {
    expect(o.search(S(), 'maslo')[0].id).toBe('butter');
    expect(o.search(S(), 'ogor').map((p) => p.id)).toContain('cucumber');
    expect(o.search(S(), '')).toEqual([]);
  });
  it('makes our own products next to similar ones', () => {
    const p = o.findOrMake(S(), 'Mleko bez laktozy');
    expect(p).toMatchObject({ id: 'x-mleko-bez-laktozy', section: 'dairy' });
    expect(o.findOrMake(S(), 'MILK').id).toBe('milk');
    expect(o.findOrMake(S(), '牛乳').id).toMatch(/^x-[a-z0-9]+$/);
  });
});

describe('W domu', () => {
  it('one tap puts a tile on the list and takes it off', () => {
    const s = o.toggleTile(S(), 'water');
    expect(s.items).toEqual([{ productId: 'water', qty: 6, done: false }]);
    expect(o.toggleTile(s, 'water').items).toEqual([]);
  });
  it('everything at once, keeping what is there', () => {
    let s = o.addItem(S(), o.getProduct(S(), 'milk')!, { amount: { n: 5, unit: 'pcs', raw: '5' } });
    s = add(s, 'banany');
    s = o.allMissing(s);
    expect(s.items.length).toBe(o.tiles(s).length + 1);
    expect(o.itemOf(s, 'milk')?.qty).toBe(5);
    s = o.patchItem(s, 'milk', { done: true });
    expect(o.allAtHome(s).items.map((i) => i.productId)).toEqual(['milk', 'bananas']);
  });
});

describe('shopping', () => {
  it('counts, finishes and keeps the rest', () => {
    let s = add(S(), 'masło 2, chleb, banany 1 kg');
    s = o.setProduct(s, { ...o.getProduct(s, 'butter')!, price: 749, promo: { kind: 'price', price: 499 } });
    s = o.setProduct(s, { ...o.getProduct(s, 'bananas')!, price: 600 });
    s = o.patchItem(s, 'butter', { done: true });
    expect(o.totals(s, D)).toEqual({ total: 1598, basket: 998, saved: 500, unpriced: 1 });
    const f = o.finish(s, D);
    expect(f.items.map((i) => i.productId)).toEqual(['bread', 'bananas']);
    expect(f.trips).toEqual([{ date: D, items: [{ productId: 'butter', qty: 2, paid: 998 }], total: 998, saved: 500 }]);
    expect(o.finish(f, D)).toBe(f);
  });
  it('starts prices again when the way of selling changes', () => {
    let s = add(S(), 'masło 2');
    s = o.setProduct(s, { ...o.getProduct(s, 'butter')!, price: 749 });
    s = o.setSold(s, 'butter', 'weight');
    expect(s.products.butter.price).toBeUndefined();
    expect(o.itemOf(s, 'butter')?.qty).toBe(500);
  });
});

describe('list as text', () => {
  it('survives the round trip', () => {
    const s = add(S(), 'mleko 6\npomidory 1,5 kg\nchleb (krojony, ciemny)\nJogurt grecki 2\nmleko 3,2%');
    const text = o.listText(s, 'Lista zakupów', (id) => id);
    expect(text).toContain('- Mleko x6');
    expect(text).toContain('- Pomidory 1,5 kg');
    const back = add(S(), text);
    const sort = (x: typeof s) => [...x.items].sort((a, b) => a.productId.localeCompare(b.productId));
    expect(sort(back)).toEqual(sort(s));
  });
  it('reads what people write', () => {
    expect(o.parseList('mleko, chleb i masło\n1. jajka\n• woda x6\n0,5 kg cebuli\n\n!!!').map((t) => t.name))
      .toEqual(['mleko', 'chleb i masło', 'jajka', 'woda', 'cebuli']);
  });
  it('leaves ticked things out', () => {
    const s = o.patchItem(add(S(), 'mleko, chleb'), 'milk', { done: true });
    expect(o.listText(s, 'L', (id) => id)).toBe('L:\n\nbakery:\n- Chleb');
  });
});

describe('saved data', () => {
  it('keeps a good state as it is', () => {
    const s = add(S(), 'mleko 6, coś dziwnego');
    expect(clean(JSON.parse(JSON.stringify(s)))).toEqual(s);
  });
  it('survives nonsense', () => {
    expect(clean(null)).toEqual(S());
    const s = clean({ v: 1, products: { milk: { sold: 'x', price: -5, history: 'no' }, '<b>': { name: 'a' } }, items: [{ productId: 'nope' }, { productId: 'milk', qty: 'a' }], sections: ['zzz', 'dairy'] });
    expect(Object.keys(s.products)).toEqual(['milk']);
    expect(s.items).toEqual([{ productId: 'milk', qty: 1, done: false }]);
    expect(s.sections[0]).toBe('dairy');
    expect(s.sections.length).toBe(12);
  });
  it('recognises a backup', () => {
    expect(readBackup('{}')).toBeUndefined();
    expect(readBackup('nope')).toBeUndefined();
    expect(readBackup(JSON.stringify(S()))).toEqual(S());
  });
});
