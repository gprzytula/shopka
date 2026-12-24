import type { Item, PlaceId, Product, State } from '../types';
import { BY_ID, CATALOG, NOW_BY_WEIGHT, OWN_PLACE, SECTION_IDS, SECTIONS, STARTER_TILES, STARTER_VERSION, TILE_GROUPS, type TileGroup } from './catalog';
import { guessPicture, isRealWord } from './icons';
import { stem, typoDistance } from './match';
import { norm, slug } from './norm';
import { clampQty, fitAmount, parseTyped, type Typed } from './parse';

/* Every change of the saved state is a pure function here: old state in, new state out. */

export function fromCatalog(id: string): Product | undefined {
  const c = BY_ID.get(id);
  return c && { id, section: c.section, sold: c.sold, ...(c.pack && { pack: c.pack }) };
}

/** Where a product is kept, unless we chose another place. */
export const defaultPlace = (p: Pick<Product, 'id' | 'section'>): PlaceId => OWN_PLACE.get(p.id) ?? SECTIONS[p.section].place;

/** The catalog's entry for a product, also for one written by hand before the catalog had it. */
const known = (p: Product) => BY_ID.get(p.id) ?? CATALOG.find((x) => p.name && [x.pl, ...(x.also ?? [])].some((n) => norm(n) === norm(p.name!)));

/**
 * Version 10 sells ham and the like by weight. Pieces become the usual weight: on the tile, on the list and in past shopping.
 * One we set up ourselves (more than one piece, or a pack size) stays in pieces.
 */
function piecesToWeight(s: State): State {
  const products = { ...s.products };
  const grams = new Map(NOW_BY_WEIGHT.filter((id) => !products[id]).map((id) => [id, BY_ID.get(id)!.qty]));
  for (const p of Object.values(products)) {
    const c = known(p);
    if (!c || !NOW_BY_WEIGHT.includes(c.id) || p.sold !== 'pcs' || p.pack || (p.usual && p.usual.qty !== 1)) continue;
    products[p.id] = { ...p, sold: 'weight', ...(p.usual && { usual: { ...p.usual, qty: c.qty } }) };
    grams.set(p.id, c.qty);
  }
  const weigh = (id: string, qty: number) => (grams.has(id) ? clampQty('weight', qty * grams.get(id)!) : qty);
  const items = s.items.map((i) => {
    if (!grams.has(i.productId)) return i;
    const { note, ...rest } = i;
    // "ser 300 g" had to be one piece with a note: now it is the amount
    const [first, ...others] = note?.split(', ') ?? [];
    const typed = first ? parseTyped(`x ${first}`).amount : undefined;
    const qty = typed?.unit === 'g' ? clampQty('weight', typed.n) : undefined;
    const left = qty ? others.join(', ') : note;
    return { ...rest, qty: qty ?? weigh(i.productId, i.qty), ...(left && { note: left }) };
  });
  const trips = s.trips.map((t) => ({ ...t, items: t.items.map((i) => ({ ...i, qty: weigh(i.productId, i.qty) })) }));
  return { ...s, products, items, trips };
}

/** Gives this phone the starter tiles it has not had yet, and what else changed since its last start. */
export function addStarterTiles(old: State): State {
  const s = old.starter < 10 ? piecesToWeight(old) : old;
  const products = { ...s.products };
  // version 4 added places: tiles still in the old usual place move there once, one put elsewhere by hand stays
  if (s.starter < 4) {
    for (const p of Object.values(products)) {
      const c = known(p);
      const place = c && OWN_PLACE.get(c.id);
      if (place && p.usual?.place === SECTIONS[c.section].place) products[p.id] = { ...p, usual: { ...p.usual, place } };
    }
  }
  // version 5 added "care": shampoo and the like move there from "clean" in the same way
  if (s.starter < 5) {
    for (const p of Object.values(products)) {
      const c = known(p);
      if (p.usual?.place === 'clean' && (c ?? p).section === 'hygiene' && !OWN_PLACE.has(c?.id ?? p.id)) products[p.id] = { ...p, usual: { ...p.usual, place: 'care' } };
    }
  }
  // version 6 added the section and place "asian": soy sauce, and the like written by hand, move there; a place chosen by hand stays
  if (s.starter < 6) {
    for (const p of Object.values(products)) {
      if (known(p)?.section !== 'asian') continue;
      const usual = p.usual?.place === SECTIONS[p.section].place ? { ...p.usual, place: 'asian' as const } : p.usual;
      products[p.id] = { ...p, section: 'asian', ...(usual && { usual }) };
    }
  }
  // before version 10 one "piece" of eggs meant a box; an amount set by hand stays
  if (s.starter < 10 && products.eggs?.usual?.qty === 1) {
    products.eggs = { ...products.eggs, usual: { ...products.eggs.usual, qty: BY_ID.get('eggs')!.qty } };
  }
  for (const { id, since, place } of STARTER_TILES) {
    if (since <= s.starter) continue;
    const c = BY_ID.get(id)!;
    const names = [c.pl, c.en, ...(c.also ?? [])].map(norm);
    // one written by hand before the catalog had it is used instead of making a second one
    const p = products[id] ?? Object.values(products).find((x) => x.name && names.includes(norm(x.name))) ?? fromCatalog(id)!;
    if (p.usual) continue;
    products[p.id] = { ...p, usual: { qty: p.sold === c.sold ? c.qty : defaultQty(p), place: place ?? defaultPlace({ id, section: p.section }) } };
  }
  return { ...s, products, starter: STARTER_VERSION };
}

export const initialState = (): State =>
  addStarterTiles({ v: 1, starter: 0, products: {}, items: [], sections: [...SECTION_IDS], trips: [], lang: 'pl', theme: 'auto', text: 'normal' });

/** Own keys only: the id may come from the address or a backup, and every object has a "constructor". */
export const getProduct = (s: State, id: string): Product | undefined =>
  Object.hasOwn(s.products, id) ? s.products[id] : fromCatalog(id);

export const nameOf = (p: Pick<Product, 'id' | 'name'>, lang: State['lang']): string =>
  p.name ?? BY_ID.get(p.id)?.[lang] ?? p.id;

/** The chosen picture, or the one of the catalog, or one that fits the name. */
export const iconOf = (p: Product, lang: State['lang']): string =>
  p.icon ?? BY_ID.get(p.id)?.icon ?? guessPicture(nameOf(p, lang), lang) ?? SECTIONS[p.section].icon;

const namesOf = (p: Product): string[] => {
  const c = BY_ID.get(p.id);
  return (p.name ? [p.name] : c ? [c.pl, c.en, ...(c.also ?? [])] : []).map(norm);
};

/** Without the English names of the catalog: Polish endings and typos make no sense there. */
const polishNamesOf = (p: Product): string[] => {
  const c = BY_ID.get(p.id);
  return p.name ? [p.name] : c ? [c.pl, ...(c.also ?? [])] : [];
};

/** Ours first, then the rest of the catalog. */
const everything = (s: State): Product[] => [
  ...Object.values(s.products),
  ...CATALOG.filter((c) => !s.products[c.id]).map((c) => fromCatalog(c.id)!),
];

/** In Polish, the middle of an English word does not count: "sera" is not horSERAdish. */
const insideNames = (s: State, p: Product): string[] => (s.lang === 'en' ? namesOf(p) : polishNamesOf(p).map(norm));

/** For what no name contains: "mleka", "sera", "mlecko", "jogutr". */
function looseScore(s: State, p: Product, q: string): number {
  const names = insideNames(s, p);
  const root = stem(q);
  return Math.min(9, ...names.map((n) => {
    if (stem(n) === root) return 0;
    const parts = n.split(' ');
    if (root.split(' ').every((w) => w.length > 2 && parts.some((x) => x.startsWith(w)))) return 1;
    if (typoDistance(q, n) !== undefined) return 2;
    return typoDistance(q, parts[0]) !== undefined ? 3 : 9;
  }));
}

/** Those of `all` that fit the text, best first. Other endings and typos count only when nothing contains it. */
function matching(s: State, all: Product[], text: string, loose = true): Product[] {
  const q = norm(text);
  if (!q) return [];
  const score = (p: Product) => Math.min(
    insideNames(s, p).some((n) => n.includes(q)) ? 3 : 9,
    ...namesOf(p).map((n) => (n === q ? 0 : n.startsWith(q) ? 1 : n.includes(' ' + q) ? 2 : 9)),
  );
  const ranked = (by: (p: Product) => number) => all.map((p) => ({ p, k: by(p) })).filter((x) => x.k < 9);
  const direct = ranked(score);
  return (direct.length || !loose ? direct : ranked((p) => looseScore(s, p, q)))
    .sort((a, b) => a.k - b.k)
    .map((x) => x.p);
}

export const search = (s: State, text: string, limit = 6, loose = true): Product[] => matching(s, everything(s), text, loose).slice(0, limit);

/** The product with exactly this name. A dot at the end does not count: "Mąka ziemniacz." loses it in a pasted list. */
export function findKnown(s: State, name: string): Product | undefined {
  const key = (n: string) => norm(n).replace(/\.$/, '');
  const q = key(name);
  return everything(s).find((p) => namesOf(p).some((n) => key(n) === q));
}

/** A product with almost this name. `sure`: only the ending differs ("mleka"); otherwise it may be a typo, so ask. */
export function findClose(s: State, name: string): { p: Product; sure: boolean } | undefined {
  const q = norm(name);
  if (q.length < 3) return undefined;
  const all = everything(s);
  const root = stem(q);
  const plural = (n: string) => q.length > 3 && (n === q + 's' || n + 's' === q);
  const same = all.filter((p) => polishNamesOf(p).some((n) => stem(n) === root) || namesOf(p).some(plural));
  // "mak" is not "mąka": a short word without an ending says too little
  if (same.length) return { p: same[0], sure: same.length === 1 && (root !== q || q.length > 3) };
  if (isRealWord(q)) return undefined;
  let best: { p: Product; d: number } | undefined;
  for (const p of all) {
    for (const n of s.lang === 'en' ? namesOf(p) : polishNamesOf(p)) {
      const d = typoDistance(q, n);
      if (d !== undefined && (!best || d < best.d)) best = { p, d };
    }
  }
  return best && { p: best.p, sure: false };
}

/** "Mleko bez laktozy" most likely stands next to "Mleko". */
function sameKind(name: string) {
  const first = norm(name).split(' ')[0];
  return CATALOG.find((c) => [c.pl, c.en, ...(c.also ?? [])].some((n) => norm(n) === first));
}

/** The product with exactly this name, or a new one of our own. */
export function findOrMake(s: State, name: string): Product {
  const known = findKnown(s, name);
  if (known) return known;
  const typed = name.trim().slice(0, 60);
  const id = 'x-' + (slug(name) || [...name].map((c) => c.codePointAt(0)!.toString(36)).join(''));
  if (s.products[id]) return s.products[id];
  const like = sameKind(name);
  return { id, name: typed[0].toUpperCase() + typed.slice(1), section: like?.section ?? 'other', sold: like?.sold ?? 'pcs' };
}

/** What a typed line means. With `guess`, `p` is a new product, but this known one was probably meant. */
export interface Meant { p: Product; typed: Typed; guess?: Product }

export function resolve(s: State, typed: Typed): Meant {
  const { whole, ...rest } = typed;
  const named = whole && findKnown(s, whole);
  if (named) return { p: named, typed: { name: whole, ...(typed.note && { note: typed.note }) } };
  const close = findKnown(s, typed.name) ? undefined : findClose(s, typed.name);
  if (close?.sure) return { p: close.p, typed: rest };
  return { p: findOrMake(s, typed.name), typed: rest, ...(close && { guess: close.p }) };
}

export const setProduct = (s: State, p: Product): State => ({ ...s, products: { ...s.products, [p.id]: p } });

export const itemOf = (s: State, id: string): Item | undefined => s.items.find((i) => i.productId === id);

/** How much is usually bought. "Szynka parmeńska" takes the weight of "Szynka", but "Woda utleniona" not the six bottles of "Woda". */
function catalogQty(p: Product): number {
  const c = BY_ID.get(p.id) ?? (p.name && p.sold === 'weight' ? sameKind(p.name) : undefined);
  return c?.sold === p.sold ? c.qty : p.sold === 'weight' ? 500 : 1;
}

export const defaultQty = (p: Product): number => p.usual?.qty ?? catalogQty(p);

/** Puts a product on the list, or updates the line that is there. A ticked line comes back. */
export function addItem(s: State, p: Product, typed: Omit<Typed, 'name'> = {}): State {
  const fit = typed.amount ? fitAmount(p, typed.amount) : {};
  const old = itemOf(s, p.id);
  const note = [fit.note, typed.note].filter(Boolean).join(', ') || old?.note;
  const item: Item = { productId: p.id, qty: fit.qty ?? old?.qty ?? defaultQty(p), done: false, ...(note && { note: note.slice(0, 120) }) };
  const items = old ? s.items.map((i) => (i === old ? item : i)) : [...s.items, item];
  return { ...setProduct(s, p), items };
}

export const patchItem = (s: State, id: string, patch: Partial<Item>): State => ({
  ...s,
  items: s.items.map((i) => {
    if (i.productId !== id) return i;
    const next = { ...i, ...patch };
    const p = getProduct(s, id);
    return p ? { ...next, qty: clampQty(p.sold, next.qty) } : next;
  }),
});

export const removeItem = (s: State, id: string): State => ({ ...s, items: s.items.filter((i) => i.productId !== id) });

export function forgetProduct(s: State, id: string): State {
  const { [id]: _, ...products } = s.products;
  return { ...removeItem(s, id), products };
}

/** Changing how a product is sold changes the meaning of its amounts, so they start again. */
export function setSold(s: State, id: string, sold: Product['sold']): State {
  const p = getProduct(s, id);
  if (!p || p.sold === sold) return s;
  const { pack: _, ...rest } = p;
  const qty = catalogQty({ ...rest, sold });
  const next: Product = { ...rest, sold, ...(p.usual && { usual: { ...p.usual, qty } }) };
  return patchItem(setProduct(s, next), id, { qty });
}

/* ---- W domu ---- */

/** A tile's place decides its tab in "W domu". Without a group: all tiles. */
export const tiles = (s: State, group?: TileGroup): Product[] =>
  Object.values(s.products).filter((p) => p.usual && (!group || TILE_GROUPS[group].includes(p.usual.place)));

/** Looks for a tile in all tabs at once. */
export const findTiles = (s: State, text: string): Product[] => matching(s, tiles(s), text);

/** Gives a product a tile. A new thing the catalog does not know goes to the tab it was typed in. */
export function addTile(s: State, { p, typed }: Meant, group: TileGroup): State {
  const isNew = !s.products[p.id] && !BY_ID.has(p.id);
  // "makaron soba" typed in "Azjatyckie" belongs there, also when it looks like other pasta
  const section = isNew && group === 'asian' ? 'asian' : isNew && group === 'nonfood' && p.section === 'other' ? 'household' : p.section;
  const qty = (typed.amount && fitAmount(p, typed.amount).qty) ?? defaultQty(p);
  return setProduct(s, { ...p, section, usual: { qty, place: p.usual?.place ?? defaultPlace({ id: p.id, section }) } });
}

/** One tap on a tile: missing ↔ at home. */
export function toggleTile(s: State, id: string): State {
  const p = s.products[id];
  if (!p) return s;
  return itemOf(s, id) ? removeItem(s, id) : addItem(s, p);
}

export const allMissing = (s: State, group: TileGroup): State =>
  tiles(s, group).reduce((acc, p) => (itemOf(acc, p.id) ? acc : addItem(acc, p)), s);

/** Everything in this tab is at home. What is already in the basket stays there. */
export function allAtHome(s: State, group: TileGroup): State {
  const here = new Set(tiles(s, group).map((p) => p.id));
  return { ...s, items: s.items.filter((i) => i.done || !here.has(i.productId)) };
}

/* ---- Shopping ---- */

/** Ends the trip: ticked things leave the list and are remembered, the rest stays. */
export function finish(s: State, today: string): State {
  const done = s.items.filter((i) => i.done);
  if (!done.length) return s;
  const items = done.map(({ productId, qty }) => ({ productId, qty }));
  return { ...s, items: s.items.filter((i) => !i.done), trips: [...s.trips, { date: today, items }].slice(-300) };
}

/** What is still to buy, by section. `ticked` can keep a line in its old place for a moment. */
export function grouped(s: State, ticked = (i: Item) => i.done): { section: State['sections'][number]; items: Item[] }[] {
  return s.sections
    .map((section) => ({ section, items: s.items.filter((i) => !ticked(i) && getProduct(s, i.productId)?.section === section) }))
    .filter((g) => g.items.length);
}

/* ---- The list as text ---- */

export function qtyText(p: Pick<Product, 'sold'>, qty: number, lang: State['lang']): string {
  if (p.sold === 'pcs') return `${qty} ${lang === 'pl' ? 'szt.' : 'pcs'}`;
  if (qty < 1000) return `${qty} g`;
  const kg = String(qty / 1000);
  return `${lang === 'pl' ? kg.replace('.', ',') : kg} kg`;
}

/** The amount next to a name: "× 6", "500 g", nothing for one piece. */
export const amountText = (p: Pick<Product, 'sold'>, qty: number, lang: State['lang']): string =>
  p.sold === 'weight' ? qtyText(p, qty, lang) : qty > 1 ? `× ${qty}` : '';

/** What is still to buy, readable in an SMS and by `parseList`. */
export function listText(s: State, title: string, sectionName: (id: State['sections'][number]) => string): string {
  const parts = grouped(s).map(({ section, items }) => {
    const lines = items.map((i) => {
      const p = getProduct(s, i.productId)!;
      // "7 days" needs its x1, or it would be read as seven of something
      const qty = p.sold === 'pcs' && i.qty === 1 && !/^\d+\s/.test(nameOf(p, s.lang)) ? '' : ' ' + (p.sold === 'pcs' ? `x${i.qty}` : qtyText(p, i.qty, s.lang));
      return `- ${nameOf(p, s.lang)}${qty}${i.note ? ` (${i.note.replace(/[()\n]/g, ' ').trim()})` : ''}`;
    });
    return `${sectionName(section)}:\n${lines.join('\n')}`;
  });
  return `${title}:\n\n${parts.join('\n\n')}`;
}

/** Reads a list from any text: ours, or somebody's "mleko, chleb, 2x masło". */
export function parseList(text: string): Typed[] {
  return text
    .slice(0, 10000)
    .split(/[\n;]/)
    .map((l) => l.trim())
    .filter((l) => l && !l.endsWith(':'))
    // a comma splits items, but not "0,5 kg", "mleko, 2" and not inside brackets
    .flatMap((l) => l.split(/,(?!\d)(?!\s*\d+(?:[.,]\d+)?\s*(?:kg|dag|dkg|g|ml|l|szt|opak|op|pcs|x|×)?\.?\s*(?:,|$))(?![^(]*\))/i))
    .map((l) => l.replace(/^\s*(?:[-–—*•·✓☐☑]|\[[ x]?\]|\d+[.)]\s)\s*/i, '').replace(/[.,\s]+$/, '').trim())
    .filter((l) => /\p{L}/u.test(l))
    .map(parseTyped)
    .map((t) => ({ ...t, name: t.name.slice(0, 60) }))
    .slice(0, 200);
}

export const addAll = (s: State, all: Meant[]): State => all.reduce((acc, { p, typed }) => addItem(acc, p, typed), s);

/** Like `addAll`, for a list that knows nothing of ours (recipes): an amount already on the list never gets smaller, and our note stays. */
export const addNeeded = (s: State, all: Meant[]): State => all.reduce((acc, { p, typed }) => {
  const old = itemOf(acc, p.id);
  const next = addItem(acc, p, typed);
  const item = itemOf(next, p.id)!;
  if (!old || old.done) return next;
  const note = !old.note || item.note?.includes(old.note) ? item.note : !item.note || old.note.includes(item.note) ? old.note : `${old.note}, ${item.note}`.slice(0, 120);
  return patchItem(next, p.id, { qty: Math.max(old.qty, item.qty), ...(note && { note }) });
}, s);
