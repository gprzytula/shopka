import { describe, expect, it } from 'vitest';
import { BY_ID, CATALOG, TILE_GROUPS, type TileGroup } from '../src/lib/catalog';
import * as o from '../src/lib/ops';
import { fitAmount, parseTyped } from '../src/lib/parse';
import { clean, readBackup } from '../src/lib/store';
import type { Product, State } from '../src/types';

const D = '2026-12-23';
const S = o.initialState;
const meant = (s: State, text: string) => o.parseList(text).map((l) => o.resolve(s, l));
const add = (s: State, text: string) => o.addAll(s, meant(s, text));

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
  it('takes a number in front as the amount, but remembers the whole name', () => {
    expect(parseTyped('2 mleka')).toMatchObject({ name: 'mleka', amount: { n: 2, unit: 'pcs' }, whole: '2 mleka' });
  });
  it('leaves names with numbers alone', () => {
    for (const t of ['mleko 3,2%', 'mleko 3,2', '7up', 'śmietana 18%']) expect(parseTyped(t)).toEqual({ name: t });
  });
  it('fits the amount to the product', () => {
    expect(fitAmount({ sold: 'pcs', pack: { qty: 1000, unit: 'ml' } }, { n: 2000, unit: 'ml', raw: '2 l' })).toEqual({ qty: 2 });
    expect(fitAmount({ sold: 'pcs' }, { n: 300, unit: 'g', raw: '300 g' })).toEqual({ note: '300 g' });
    expect(fitAmount({ sold: 'weight' }, { n: 3, unit: 'pcs', raw: '3 szt' })).toEqual({ note: '3 szt' });
  });
});

describe('products', () => {
  it('catalog is sound', () => {
    expect(BY_ID.size).toBe(CATALOG.length);
    for (const c of CATALOG) expect(c.pl && c.en && c.icon, c.id).toBeTruthy();
    for (const c of CATALOG) for (const n of [c.pl, c.en, ...(c.also ?? [])]) expect(o.findOrMake({ ...S(), products: {} }, n).id, n).toBe(c.id);
    const names = CATALOG.map((c) => c.pl.toLowerCase());
    expect(new Set(names).size).toBe(names.length);
  });
  it('short names survive a shared list, and the full ones still work', () => {
    for (const c of CATALOG) {
      const s = o.addItem({ ...S(), products: {} }, o.fromCatalog(c.id)!);
      const text = o.listText(s, 'Lista', (x) => x);
      expect(meant(S(), text).map((m) => [m.p.id, m.guess]), text).toEqual([[c.id, undefined]]);
    }
    expect(o.findKnown(S(), 'Preparat do czyszczenia zmywarki')?.id).toBe('dishwasher-cleaner');
    expect(o.findKnown(S(), 'czyscik do zmyw')?.id).toBe('dishwasher-cleaner');
    // names from before, still in lists sent earlier
    const before = { 'Ogórek szklarn.': 'cucumber', 'Tabl. do czyszcz. ekspresu': 'coffee-machine-tablets', 'Tabl. odkam. do ekspresu': 'descaling-tablets', 'Płyn do czarnego': 'washing-liquid-black', 'Płyn do koloru': 'washing-liquid-colour', 'Pasta tamarynd.': 'tamarind', 'Corn flour': 'corn-flour' };
    for (const [name, id] of Object.entries(before)) expect(o.findKnown(S(), name)?.id, name).toBe(id);
    // Przepisnik calls dymka "spring onion" and szczypiorek "chives"
    expect(['spring onion', 'chives'].map((n) => o.findKnown({ ...S(), lang: 'en' }, n)?.id)).toEqual(['green-onion', 'spring-onion']);
    expect(o.search(S(), 'tabletki').map((p) => p.id)).toEqual(expect.arrayContaining(['dishwasher-tablets', 'coffee-machine-tablets', 'descaling-tablets']));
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

describe('natural typing', () => {
  const meant = (text: string, s = S()) => o.resolve(s, parseTyped(text));
  it('knows other endings', () => {
    for (const [text, id] of Object.entries({
      '2 mleka': 'milk', '3 masła': 'butter', '2 chleby': 'bread', '6 bułek': 'rolls', '10 jaj': 'eggs', '10 jajek': 'eggs',
      wody: 'water', '2 soki': 'juice', '0,5 kg cebuli': 'onion', '1 kg pomidorów': 'tomatoes', 'ziemniaków': 'potatoes',
      '4 jogurty naturalne': 'yogurt', 'papieru toaletowego': 'toilet-paper', 'wody gazowanej': 'sparkling-water',
      'sera żółtego': 'cheese', '2 serki wiejskie': 'country-cheese', 'mięsa mielonego': 'minced-meat', apple: 'apples',
    })) {
      const m = meant(text);
      expect([m.p.id, m.guess], text).toEqual([id, undefined]);
    }
    expect(meant('2 mleka').typed.amount?.n).toBe(2);
  });
  it('asks about typos and never decides alone', () => {
    for (const [text, id] of Object.entries({ mlecko: 'milk', mlkeo: 'milk', chelb: 'bread', 'jogurt natualny': 'yogurt', mak: 'flour' })) {
      const m = meant(text);
      expect(m.guess?.id, text).toBe(id);
      expect(m.p.id, text).toMatch(/^x-/);
    }
  });
  it('leaves different things alone', () => {
    for (const text of ['soda', 'śmietana 12%', 'mleko 3,2%', 'mleko bez laktozy', 'kakao', 'ryby', 'woda niegazowana', 'grejpfrut']) {
      const m = meant(text);
      expect([m.p.id.slice(0, 2), m.guess?.id], text).toEqual(['x-', undefined]);
    }
  });
  it('keeps a product whose name starts with a number', () => {
    const seven = o.findOrMake(S(), '7 days');
    const s = o.addItem(S(), seven);
    expect(meant('7 days', s)).toEqual({ p: seven, typed: { name: '7 days' } });
    expect(add(S(), o.listText(s, 'L', (id) => id)).items).toEqual(s.items);
  });
  it('suggests known things for typos and endings', () => {
    expect(o.search(S(), 'mlecko')[0].id).toBe('milk');
    expect(o.search(S(), 'sera').map((p) => p.id)).toContain('cheese');
    expect(o.search(S(), 'sera').map((p) => p.id)).not.toContain('horseradish');
    expect(o.search({ ...S(), lang: 'en' }, 'radish').map((p) => p.id)).toContain('horseradish');
    expect(o.search(S(), 'jogutr').map((p) => p.id)).toContain('yogurt');
    expect(o.search(S(), 'mlecko', 6, false)).toEqual([]);
  });
  it('splits a line with commas, keeping amounts', () => {
    expect(o.parseList('mleko, 2, chleb, ser 0,5 kg, 3 masła,').map((t) => [t.name, t.amount?.n]))
      .toEqual([['mleko', 2], ['chleb', undefined], ['ser', 500], ['masła', 3]]);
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
    s = add(s, 'gruszki');
    s = o.allMissing(s, 'food');
    expect(s.items.length).toBe(o.tiles(s, 'food').length + 1);
    expect(o.itemOf(s, 'milk')?.qty).toBe(5);
    s = o.patchItem(s, 'milk', { done: true });
    expect(o.allAtHome(s, 'food').items.map((i) => i.productId)).toEqual(['milk', 'pears']);
  });
  it('keeps food and other things in separate tabs', () => {
    const [food, asian, nonfood] = [o.tiles(S(), 'food'), o.tiles(S(), 'asian'), o.tiles(S(), 'nonfood')];
    expect(asian.length).toBe(25);
    expect(food.length + asian.length + nonfood.length).toBe(o.tiles(S()).length);
    expect(food.some((p) => p.section === 'household')).toBe(false);
    const s = o.allMissing(o.toggleTile(S(), 'milk'), 'nonfood');
    expect(s.items.length).toBe(nonfood.length + 1);
    expect(o.allAtHome(s, 'nonfood').items.map((i) => i.productId)).toEqual(['milk']);
  });
  it('puts a new tile in the tab it was typed in, unless it is known', () => {
    const tile = (text: string, group: TileGroup) => {
      const [m] = meant(S(), text);
      return o.addTile(S(), m, group).products[m.p.id];
    };
    expect(tile('wycieraczka 2', 'nonfood')).toMatchObject({ section: 'household', usual: { qty: 2, place: 'clean' } });
    expect(tile('wycieraczka', 'food')).toMatchObject({ section: 'other', usual: { qty: 1, place: 'cupboard' } });
    expect(tile('makaron soba', 'asian')).toMatchObject({ section: 'asian', usual: { place: 'asian' } });
    expect(tile('kefir', 'asian').usual?.place).toBe('fridge');
    expect(tile('kimchi', 'food').usual?.place).toBe('asian');
    expect(tile('kefir', 'nonfood').usual?.place).toBe('fridge');
    expect(tile('szampon', 'food').usual?.place).toBe('care');
  });
});

describe('looking for a tile', () => {
  const ids = (s: State, text: string) => o.findTiles(s, text).map((p) => p.id);
  it('looks in all tabs, without accents, with other endings and typos', () => {
    expect(ids(S(), 'maslo')[0]).toBe('butter');
    expect(ids(S(), 'mleka')).toContain('milk');
    expect(ids(S(), 'mlecko')).toContain('milk');
    const groups = (Object.keys(TILE_GROUPS) as TileGroup[]).filter((g) => o.tiles(S(), g).some((p) => ids(S(), 's').includes(p.id)));
    expect(groups).toEqual(Object.keys(TILE_GROUPS));
  });
  it('finds only what has a tile, and all of it', () => {
    expect(o.findKnown(S(), 'kimchi')).toBeTruthy();
    expect(ids(S(), 'kimchi')).toEqual([]);
    expect(ids(S(), ' ')).toEqual([]);
    expect(ids(S(), 'a').length).toBeGreaterThan(6);
    const s = o.addTile(S(), meant(S(), 'kimchi')[0], 'asian');
    expect(ids(s, 'kimchi')).toHaveLength(1);
  });
});

describe('shopping', () => {
  it('finishes and keeps the rest', () => {
    let s = add(S(), 'masło 2, chleb, banany 1 kg');
    s = o.patchItem(s, 'butter', { done: true });
    const f = o.finish(s, D);
    expect(f.items.map((i) => i.productId)).toEqual(['bread', 'bananas']);
    expect(f.trips).toEqual([{ date: D, items: [{ productId: 'butter', qty: 2 }] }]);
    expect(clean(JSON.parse(JSON.stringify(f)))).toEqual(f);
    expect(o.finish(f, D)).toBe(f);
  });
  it('can keep a ticked line in its place', () => {
    const s = o.patchItem(add(S(), 'mleko, chleb'), 'milk', { done: true });
    expect(o.grouped(s).map((g) => g.section)).toEqual(['bakery']);
    expect(o.grouped(s, () => false).map((g) => g.section)).toEqual(['bakery', 'dairy']);
  });
  it('writes amounts for the shop', () => {
    expect([o.amountText({ sold: 'pcs' }, 1, 'pl'), o.amountText({ sold: 'pcs' }, 6, 'pl'), o.amountText({ sold: 'weight' }, 1500, 'pl')]).toEqual(['', '× 6', '1,5 kg']);
  });
  it('starts with the amount people usually buy', () => {
    const qty = (text: string) => add({ ...S(), products: {} }, text).items[0].qty;
    const asked = {
      'polędwica sopocka': 200, szynka: 200, 'ser żółty': 200, 'ser w kawałku': 300, 'mięso mielone': 500, imbir: 100, 'pietruszka korzeń': 200,
      ziemniaki: 1500, jabłka: 1000, pomidory: 500, jajka: 10, bułki: 4, woda: 6, mleko: 2, masło: 1, chleb: 1,
      'szynka parmeńska': 200, 'woda utleniona': 1, 'szynka 30 dag': 300,
    };
    expect(Object.fromEntries(Object.keys(asked).map((x) => [x, qty(x)]))).toEqual(asked);
    // weight in steps of the − and + buttons, and never a whole kilo of ginger again
    for (const c of CATALOG) expect(c.sold === 'weight' ? c.qty % 100 === 0 && c.qty >= 100 && c.qty <= 1500 : c.qty >= 1 && c.qty <= 10, c.id).toBe(true);
  });
  it('starts the amount again when the way of selling changes', () => {
    let s = add(S(), 'masło 2');
    s = o.setSold(s, 'butter', 'weight');
    expect(s.products.butter).toMatchObject({ sold: 'weight', usual: { qty: 500 } });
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

describe('a list from Przepisnik', () => {
  const needed = (s: State, text: string) => o.addNeeded(s, meant(s, text));
  it('reads its lines', () => {
    const s = needed(S(), 'masło 50 g\nmleko 1500 ml\ncebula 3 szt.\nczosnek (4 ząbki)\nmąka orkiszowa 300 g (sprawdź w domu)');
    expect(s.items.map((i) => [i.productId, i.qty, i.note])).toEqual([
      ['butter', 1, undefined], ['milk', 2, undefined], ['onion', 500, '3 szt.'.replace('.', '')], ['garlic', 1, '4 ząbki'], ['x-maka-orkiszowa', 1, '300 g, sprawdź w domu'],
    ]);
  });
  it('never makes our list smaller or drops a note', () => {
    let s = o.patchItem(add(S(), 'mleko 6, masło'), 'milk', { note: 'to zielone' });
    s = needed(s, 'mleko 250 ml (sprawdź w domu)\nmasło 600 g');
    expect(o.itemOf(s, 'milk')).toMatchObject({ qty: 6, note: 'to zielone, sprawdź w domu' });
    expect(o.itemOf(s, 'butter')?.qty).toBe(3);
    expect(needed(s, 'mleko 250 ml (sprawdź w domu)\nmasło 600 g')).toEqual(s); // sent twice
  });
});

describe('saved data', () => {
  it('keeps a good state as it is', () => {
    const s = add(S(), 'mleko 6, coś dziwnego');
    expect(clean(JSON.parse(JSON.stringify(s)))).toEqual(s);
  });
  it('keeps the optional fields', () => {
    const s: State = { ...S(), text: 'large', backup: '2026-12-01', snooze: '2026-12-08' };
    expect(clean(JSON.parse(JSON.stringify(s)))).toEqual(s);
  });
  it('loads a save from the time of prices, and keeps everything but them', () => {
    const now = o.finish(o.patchItem(add(S(), 'masło 2, chleb, coś dziwnego'), 'butter', { done: true }), D);
    const old = {
      ...now,
      products: Object.fromEntries(Object.entries(now.products).map(([id, p]) =>
        [id, { ...p, price: 749, promo: { kind: 'price', price: 499, until: D, card: true }, history: [{ date: D, price: 749, promo: false }] }])),
      trips: now.trips.map((t) => ({ ...t, items: t.items.map((i) => ({ ...i, paid: 998 })), total: 998, saved: 500 })),
    };
    expect(clean(JSON.parse(JSON.stringify(old)))).toEqual(now);
    expect(readBackup(JSON.stringify(old))).toEqual(now);
  });
  it('survives nonsense', () => {
    expect(clean(null)).toEqual(S());
    const s = clean({ v: 1, starter: S().starter, products: { milk: { sold: 'x', usual: 'no' }, '<b>': { name: 'a' } }, items: [{ productId: 'nope' }, { productId: 'milk', qty: 'a' }], sections: ['zzz', 'dairy'] });
    expect(Object.keys(s.products)).toEqual(['milk']);
    expect(s.items).toEqual([{ productId: 'milk', qty: 1, done: false }]);
    expect(s.sections[0]).toBe('dairy');
    expect(s.sections.length).toBe(13);
  });
  it('knows no product called like a built-in property', () => {
    for (const id of ['constructor', 'toString', '__proto__']) {
      expect(o.getProduct(S(), id), id).toBeUndefined();
      expect(clean({ ...S(), items: [{ productId: id, qty: 1 }] }).items, id).toEqual([]);
    }
  });
  it('knows what our recipes need, also in the words of Przepisnik', () => {
    const asked = {
      asian: 'sos ostrygowy\nolej chilli\nciemny sos sojowy\nkimchi\nwino shaoxing\nmakaron udon\npasta doubanjiang\npasta miso\nkostka curry\nsos rybny\npanko\nmakaron ryżowy\nświeży makaron jajeczny\npasta z tamaryndowca\nsezam\nskrobia kukurydziana\ntahini\nmąka ryżowa\nglutaminian sodu\ndashi\nwakame\ndoenjang\nryż do sushi\nwasabi',
      dry: 'proszek do pieczenia\ncukier puder\nmąka pszenna\nmąka ziemniaczana\nmąka kukurydziana\ngalaretka\npapryka słodka mielona\npapryka ostra mielona\nbulion w proszku\nkumin\nczosnek granulowany\ngałka muszkatołowa\npieprz biały\noliwa',
      produce: 'dymka\nkiełki fasoli mung\nczerwona cebula\nkoper',
      meat: 'łopatka wieprzowa\nwołowina mielona',
      dairy: 'margaryna',
      sweets: 'biszkopty',
    };
    for (const [section, text] of Object.entries(asked)) {
      const found = meant(S(), text);
      expect(new Set(found.map((m) => m.p.id)).size).toBe(text.split('\n').length);
      for (const { p, guess } of found) expect([BY_ID.has(p.id), p.section, guess], p.id).toEqual([true, section, undefined]);
    }
  });
  it('does not take another real word for a typo', () => {
    for (const { p, guess } of meant(S(), 'mięso\nkrem')) expect([p.id.startsWith('x-'), guess], p.id).toEqual([true, undefined]);
    expect(meant(S(), 'mlecko')[0].guess?.id).toBe('milk');
  });
  it('gives an older phone the new tiles once', () => {
    const s = S();
    const { starter: _, ...old } = { ...s, products: {
      milk: { ...s.products.milk, usual: { qty: 9, place: 'fridge' as const } },
      tomatoes: { ...s.products.tomatoes, usual: undefined, name: 'Pomidory malinowe' },
      'x-serek-grani': { id: 'x-serek-grani', name: 'serek grani', section: 'dairy' as const, sold: 'pcs' as const },
    } };
    const next = clean(JSON.parse(JSON.stringify(old)));
    expect(next.products.milk.usual?.qty).toBe(9);
    expect(next.products.butter).toBeUndefined(); // removed by hand earlier
    expect(next.products.tomatoes).toMatchObject({ name: 'Pomidory malinowe', usual: { qty: 500 } });
    expect(next.products.grani).toBeUndefined();
    expect(next.products['x-serek-grani'].usual).toBeTruthy();
    const { garlic: _g, ...products } = next.products;
    expect(clean({ ...next, products }).products.garlic).toBeUndefined();
  });
  it('has the usual things in the catalog', () => {
    const asked = 'czosnek\ncebula\nziemniaki\nogórek szklarniowy\npomidor\npapryka\nmleko\nmajonez wege\nbanany\nplacki do pizzy\nfilet z piersi kurczaka\nlosos wedzony na zimno plastry\nSerek Grani\nTwaróg\nBiały serek ala Amette\njajka\nmąka\npolędwica sopocka\nkukurydza w puszce\nCola Zero\nmusztarda\nWrappy do tortilli\nser żółty\nBuraki gotowane\nJogurt naturalny\nAwokado';
    const ids = o.parseList(asked).map((l) => o.findOrMake(S(), l.name));
    expect(new Set(ids.map((p) => p.id)).size).toBe(26);
    for (const p of ids) expect(p.usual, p.id).toBeTruthy();
    expect(o.tiles(S()).length).toBe(110);
  });
  it('has the usual things that are not food', () => {
    const asked = 'Tabletki do czyszczenia ekspresu\nTabletki odkamieniające do ekspresu\nPłyn do płukania do prania\nPłyn do prania - czarne\nPłyn do prania - kolorowe\nPłyn do zmywarki\nPapier toaletowy\nRęczniki papierowe\nPreparat do czyszczenia zmywarki\nPreparat do czyszczenia pralki\nUniwersalny płyn do podłóg\nPłyn do szyb\nPłyn do różnych powierzchni (Pronto)\nDomestos\nMleczko do czyszczenia';
    const found = meant(S(), asked);
    expect(new Set(found.map((m) => m.p.id)).size).toBe(15);
    for (const { p, guess } of found) expect([TILE_GROUPS.nonfood.includes(p.usual!.place), guess], p.id).toEqual([true, undefined]);
    // a phone with the previous tiles gets them too, and keeps its own
    const old = { ...S(), starter: 2, products: { milk: S().products.milk } };
    expect(o.tiles(clean(old), 'nonfood').length).toBe(30);
    expect(o.tiles(clean(old), 'food').length).toBe(21); // milk, the ten of version 5, the three of version 8 and the seven of version 9
  });
  it('has the usual things added later, each in its place', () => {
    const asked = {
      fridge: 'Guacamole\nSer Feta\nSer kozi',
      cupboard: 'Piwo żywiec zero\nKawa w ziarniach 1 kg\nOlej rzepakowy\nOcet\nCukier (1 kg)\nSok z limonki (koncentrat)\nSok z cytryny (koncentrat)\nSpody na pizze (Placki na pizze)',
      clean: 'Mydło w płynie\nPlyn do mycia naczyn',
      care: 'Platki kosmetyczne\nŻel pod prysznic\nSzampon\nTonik do Twarzy\nKrem do twarzy\nSerum do twarzy\nKrem pod oczy\nSerum pod oczy\nMydło w kostce',
      asian: 'sos sojowy\nmirin\nocet ryżowy\nPasta paprykowa Gochujang\nPapryka chilli Gochugaru\nSos Tonkatsu\nSos chilli sriracha\nOlej sezamowy\nNori\nGrzyby shitake\nsos Worcester\nsos ostrygowy\nolej chilli\nmakaron udon\npasta doubanjiang\npasta miso\nkostki curry japonskie\nsos rybny\npanko\nmakaron ryżowy\npasta z tamaryndowca\nsezam\ntahini\nmaka ryzowa\nglutaminian sodu',
    };
    for (const [place, text] of Object.entries(asked)) {
      const found = meant(S(), text);
      expect(new Set(found.map((m) => m.p.id)).size).toBe(text.split('\n').length);
      for (const { p, guess } of found) expect([p.usual?.place, guess], p.id).toEqual([place, undefined]);
    }
  });
  it('moves shampoo and the like from cleaning to care once', () => {
    const tile = (id: string, more = {}) => ({ ...o.getProduct(S(), id), id, sold: 'pcs' as const, usual: { qty: 2, place: 'clean' as const }, ...more });
    const old = { ...S(), starter: 4, products: {
      shampoo: tile('shampoo'), domestos: tile('domestos'), toothpaste: tile('toothpaste', { usual: { qty: 1, place: 'cupboard' } }),
      'x-krem': tile('x-krem', { name: 'krem pod oczy', section: 'other' }), 'x-mydlo': tile('x-mydlo', { name: 'mydło w płynie', section: 'other' }),
    } };
    const next = clean(JSON.parse(JSON.stringify(old)));
    expect(Object.keys(old.products).map((id) => next.products[id].usual?.place)).toEqual(['care', 'clean', 'cupboard', 'care', 'clean']);
    expect([next.products['eye-cream'], next.products['liquid-soap']]).toEqual([undefined, undefined]); // ours are used instead
    const back = o.setProduct(next, { ...next.products.shampoo, usual: { qty: 2, place: 'clean' } });
    expect(clean(JSON.parse(JSON.stringify(back))).products.shampoo.usual?.place).toBe('clean');
  });
  it('moves soy sauce and the like to "Azjatyckie" once', () => {
    const p = (id: string, more: Partial<Product>): Product => ({ id, section: 'sauces', sold: 'pcs', ...more });
    const cupboard = { qty: 2, place: 'cupboard' as const };
    const { products: all } = S();
    const old = { ...S(), starter: 5, sections: S().sections.filter((x) => x !== 'asian'), products: {
      milk: all.milk, vinegar: all.vinegar,
      'soy-sauce': p('soy-sauce', { pack: { qty: 150, unit: 'ml' }, usual: cupboard }),
      'x-mirin': p('x-mirin', { name: 'mirin', section: 'other', usual: { qty: 1, place: 'fridge' } }),
      'x-nori': p('x-nori', { name: 'Nori', section: 'other' }),
      'x-ocet-ryzowy': p('x-ocet-ryzowy', { name: 'Ocet ryżowy', usual: cupboard }),
    } };
    const next = clean(JSON.parse(JSON.stringify(old)));
    expect(next.sections.at(-1)).toBe('asian');
    expect(next.products['soy-sauce']).toMatchObject({ section: 'asian', pack: { qty: 150 }, usual: { qty: 2, place: 'asian' } });
    expect(next.products['x-mirin']).toMatchObject({ section: 'asian', usual: { place: 'fridge' } }); // put there by hand
    expect(next.products['x-nori']).toMatchObject({ section: 'asian', usual: { qty: 1, place: 'asian' } });
    expect(next.products['x-ocet-ryzowy']).toMatchObject({ section: 'asian', usual: { place: 'asian' } });
    expect(next.products.vinegar).toEqual(all.vinegar);
    expect(Object.values(next.products).filter((x) => x.section === 'asian').length).toBe(25); // no second mirin or nori
    const back = o.setProduct(next, { ...next.products['soy-sauce'], section: 'sauces', usual: cupboard });
    expect(clean(JSON.parse(JSON.stringify(back))).products['soy-sauce']).toMatchObject({ section: 'sauces', usual: cupboard });
  });
  it('gives a phone with version 7 the three new food tiles, however they are typed', () => {
    const fresh = ['semolina', 'matcha-granola', 'hot-smoked-salmon'];
    const products = Object.fromEntries(Object.entries(S().products).filter(([id]) => !fresh.includes(id) && id !== 'butter'));
    const next = clean(JSON.parse(JSON.stringify({ ...S(), starter: 7, products })));
    expect(fresh.map((id) => next.products[id]?.usual?.place)).toEqual(['cupboard', 'cupboard', 'fridge']);
    expect(next.products.butter).toBeUndefined();
    const typed = meant(S(), 'kasza manna\nkaszy manny\nMusli granola - Matcha smak\ngranola matcha\nLosos wedzony na goraco\nłososia wędzonego na gorąco\nłosoś wędzony\nkasza gryczana');
    expect(typed.map((m) => (m.guess ?? m.p).id)).toEqual(['semolina', 'semolina', 'matcha-granola', 'matcha-granola', 'hot-smoked-salmon', 'hot-smoked-salmon', 'smoked-salmon', 'buckwheat']);
  });
  it('gives a phone with version 8 the cotton buds, or uses the ones it already has', () => {
    const { 'cotton-buds': _, butter: _b, ...products } = S().products;
    const next = clean(JSON.parse(JSON.stringify({ ...S(), starter: 8, products })));
    expect(next.products['cotton-buds']?.usual).toEqual({ qty: 1, place: 'care' });
    expect(next.products.butter).toBeUndefined();
    const own: Product = { id: 'x-patyczki', name: 'patyczki', icon: 'cotton-buds', section: 'other', sold: 'pcs', usual: { qty: 2, place: 'clean' } };
    const kept = clean(JSON.parse(JSON.stringify({ ...S(), starter: 8, products: { ...products, 'x-patyczki': own } })));
    expect(kept.products['cotton-buds']).toBeUndefined();
    expect(kept.products['x-patyczki']).toMatchObject({ icon: 'cotton-buds', usual: { qty: 2, place: 'clean' } });
    const typed = meant(S(), 'Patyczki do uszu\npatyczki\npatyczków do uszu\nplatki kosmetyczne');
    expect(typed.map((m) => (m.guess ?? m.p).id)).toEqual(['cotton-buds', 'cotton-buds', 'cotton-buds', 'cotton-pads']);
  });
  it('gives a phone with version 8 the new tiles for the house, however they are typed', () => {
    const fresh = ['aluminium-foil', 'cling-film', 'baking-paper', 'drain-cleaner', 'rinse-aid'];
    const products = Object.fromEntries(Object.entries(S().products).filter(([id]) => !fresh.includes(id)));
    const next = clean(JSON.parse(JSON.stringify({ ...S(), starter: 8, products })));
    expect(fresh.map((id) => next.products[id]?.usual?.place)).toEqual(['clean', 'clean', 'clean', 'clean', 'dishwasher']);
    const typed = meant(S(), 'Folia aluminiowa\nfolii spozywczej\npapieru do pieczenia\nkreta\nNableszczacz do zmywarki\nnabłyszczacz\npłyn do zmywarki');
    expect(typed.map((m) => (m.guess ?? m.p).id)).toEqual([...fresh, 'rinse-aid', 'dishwasher-liquid']);
    expect(meant(S(), 'krem').map((m) => (m.guess ?? m.p).id)).not.toContain('drain-cleaner');
  });
  it('gives a phone with version 8 the new food tiles', () => {
    const fresh = ['minced-meat', 'parmesan', 'oats', 'buckwheat', 'tuna', 'baking-powder', 'olives'];
    const products = Object.fromEntries(Object.entries(S().products).filter(([id]) => !fresh.includes(id)));
    const next = clean(JSON.parse(JSON.stringify({ ...S(), starter: 8, products })));
    expect(fresh.map((id) => next.products[id]?.usual?.place)).toEqual(['fridge', 'fridge', 'cupboard', 'cupboard', 'cupboard', 'cupboard', 'cupboard']);
    const typed = meant(S(), 'mieso mielone\nparmezanu\nPlatki owsiane\nkaszy gryczanej\nTunczyk\nproszek do pieczniea\noliwek');
    expect(typed.map((m) => (m.guess ?? m.p).id)).toEqual(fresh);
    expect(meant(S(), 'kapary')[0].guess).toBeUndefined(); // only the same picture
  });
  it('knows some products without giving them a tile', () => {
    const typed = meant(S(), 'szpinaku\nsoczewica\nchrzan\nmascarpone\nricotty\nhaloumi\nmaslanka\nrodzynek\npieczywo chrupkie\nmleczko kokosowe');
    const ids = ['spinach', 'lentils', 'horseradish', 'mascarpone', 'ricotta', 'halloumi', 'buttermilk', 'raisins', 'crispbread', 'coconut-milk'];
    expect(typed.map((m) => (m.guess ?? m.p).id)).toEqual(ids);
    for (const id of ids) expect(S().products[id]?.usual, id).toBeUndefined();
    expect(BY_ID.get('coconut-milk')?.section).toBe('asian');
  });
  it('gives a phone with version 6 the new Asian tiles, and keeps one removed by hand', () => {
    const products = Object.fromEntries(Object.entries(S().products).filter(([, p]) => p.section !== 'asian' || ['soy-sauce', 'nori'].includes(p.id)));
    const next = clean(JSON.parse(JSON.stringify({ ...S(), starter: 6, products })));
    expect(o.tiles(next, 'asian').length).toBe(16);
    expect(next.products.mirin).toBeUndefined();
  });
  it('turns pieces of ham and the like into weight once', () => {
    const now = S().products;
    const pcs = (id: string, qty: number, more: Partial<Product> = {}): Product => ({ ...now[id], sold: 'pcs', usual: { qty, place: 'fridge' }, ...more });
    const old: State = { ...S(), starter: 9,
      products: { ...now, sopocka: pcs('sopocka', 1), cheese: pcs('cheese', 1), 'minced-meat': pcs('minced-meat', 1), ham: pcs('ham', 2), eggs: pcs('eggs', 1),
        bacon: { id: 'bacon', section: 'meat', sold: 'pcs', pack: { qty: 150, unit: 'g' } } },
      items: [
        { productId: 'sopocka', qty: 2, done: false }, { productId: 'cheese', qty: 1, note: '300 g, w plastrach', done: false },
        { productId: 'minced-meat', qty: 1, note: 'wołowe', done: true }, { productId: 'ham', qty: 2, done: false }, { productId: 'bacon', qty: 1, done: false },
      ],
      trips: [{ date: D, items: [{ productId: 'sopocka', qty: 1 }, { productId: 'sausage', qty: 1 }, { productId: 'ham', qty: 2 }, { productId: 'butter', qty: 1 }] }],
    };
    const next = clean(JSON.parse(JSON.stringify(old)));
    expect(['sopocka', 'cheese', 'minced-meat', 'ham', 'eggs'].map((id) => [next.products[id].sold, next.products[id].usual?.qty]))
      .toEqual([['weight', 200], ['weight', 200], ['weight', 500], ['pcs', 2], ['pcs', 10]]); // two packs of ham were chosen by hand
    expect(next.products.bacon).toEqual(old.products.bacon);
    expect(next.items).toEqual([
      { productId: 'sopocka', qty: 400, done: false }, { productId: 'cheese', qty: 300, note: 'w plastrach', done: false },
      { productId: 'minced-meat', qty: 500, note: 'wołowe', done: true }, { productId: 'ham', qty: 2, done: false }, { productId: 'bacon', qty: 1, done: false },
    ]);
    expect(next.trips[0].items.map((i) => i.qty)).toEqual([200, 500, 2, 1]); // sausage is known only from the trip
    expect(clean(JSON.parse(JSON.stringify(next)))).toEqual(next);
    const back = o.setSold(next, 'sopocka', 'pcs');
    expect(clean(JSON.parse(JSON.stringify(back))).products.sopocka).toMatchObject({ sold: 'pcs', usual: { qty: 1 } });
  });
  it('moves tiles to the newer places once', () => {
    const at = (s: State, id: string) => s.products[id].usual?.place;
    expect(['milk', 'water', 'dishwasher-liquid', 'descaling-tablets', 'washing-liquid-black', 'domestos', 'butter'].map((id) => at(S(), id)))
      .toEqual(['wardrobe', 'wardrobe', 'dishwasher', 'coffee', 'laundry', 'clean', 'fridge']);
    const put = (s: State, id: string, place: 'fridge' | 'cupboard' | 'clean') =>
      o.setProduct(s, { ...o.getProduct(s, id)!, usual: { qty: 3, place } });
    let old = put(put(put({ ...S(), starter: 3 }, 'milk', 'fridge'), 'water', 'fridge'), 'fabric-softener', 'clean');
    old = o.setProduct(old, { id: 'x-plyn-do-zmywarki', name: 'płyn do zmywarki', section: 'other', sold: 'pcs', usual: { qty: 1, place: 'clean' } });
    const next = clean(JSON.parse(JSON.stringify(old)));
    expect(next.products.milk.usual).toEqual({ qty: 3, place: 'wardrobe' });
    expect(at(next, 'water')).toBe('fridge'); // put there by hand
    expect(at(next, 'fabric-softener')).toBe('laundry');
    expect(at(next, 'x-plyn-do-zmywarki')).toBe('dishwasher');
    expect(at(clean(put(next, 'milk', 'fridge')), 'milk')).toBe('fridge'); // moved back by hand later
  });
  it('recognises a backup', () => {
    expect(readBackup('{}')).toBeUndefined();
    expect(readBackup('nope')).toBeUndefined();
    expect(readBackup(JSON.stringify(S()))).toEqual(S());
  });
});
