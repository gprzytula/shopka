import type { Item, PricePoint, Product, Promo, SectionId, State, Trip } from '../types';
import { BY_ID, PLACE_IDS, SECTION_IDS } from './catalog';
import { isPicture } from './icons';
import { addStarterTiles, initialState } from './ops';
import { clampQty } from './parse';

export const KEY = 'shopka.v1';

const obj = (x: unknown): Record<string, unknown> => (x && typeof x === 'object' && !Array.isArray(x) ? (x as Record<string, unknown>) : {});
const arr = (x: unknown): unknown[] => (Array.isArray(x) ? x : []);
const int = (x: unknown, min: number, max: number): number | undefined =>
  typeof x === 'number' && Number.isInteger(x) && x >= min && x <= max ? x : undefined;
const day = (x: unknown): string | undefined => (typeof x === 'string' && /^\d{4}-\d\d-\d\d$/.test(x) ? x : undefined);
const str = (x: unknown, max: number): string | undefined => (typeof x === 'string' && x.trim() ? x.slice(0, max) : undefined);
const price = (x: unknown) => int(x, 1, 9_999_999);
/** Leaves out the keys that have no value. */
const only = <T extends object>(o: T): T => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as T;

function cleanPromo(x: unknown): Promo | undefined {
  const o = obj(x);
  if (o.kind !== 'price' && o.kind !== 'free' && o.kind !== 'second') return undefined;
  return only<Promo>({
    kind: o.kind, price: price(o.price), min: int(o.min, 1, 99), buy: int(o.buy, 1, 20), free: int(o.free, 1, 20),
    percent: int(o.percent, 1, 100), until: day(o.until), card: o.card === true || undefined,
  });
}

function cleanProduct(id: string, x: unknown): Product | undefined {
  const o = obj(x);
  const name = str(o.name, 60);
  if (!/^[a-z0-9-]{1,120}$/.test(id) || (!name && !BY_ID.has(id))) return undefined;
  const sold = o.sold === 'weight' ? 'weight' : 'pcs';
  const pack = obj(o.pack);
  const packQty = int(pack.qty, 1, 100_000);
  const usual = obj(o.usual);
  return only<Product>({
    id, name, sold,
    icon: isPicture(o.icon) ? o.icon : undefined,
    section: SECTION_IDS.includes(o.section as SectionId) ? (o.section as SectionId) : 'other',
    pack: packQty && (pack.unit === 'g' || pack.unit === 'ml') ? { qty: packQty, unit: pack.unit } : undefined,
    usual: o.usual ? { qty: clampQty(sold, Number(usual.qty) || 1), place: PLACE_IDS.find((p) => p === usual.place) ?? 'cupboard' } : undefined,
    price: price(o.price),
    promo: cleanPromo(o.promo),
    history: arr(o.history).flatMap((h): PricePoint[] => {
      const { date, price: pr, promo } = obj(h);
      return day(date) && price(pr) ? [{ date: date as string, price: pr as number, promo: promo === true }] : [];
    }).slice(-60),
  });
}

/** Accepts anything (an old save, a backup file) and returns a state the app can use. */
export function clean(x: unknown): State {
  const o = obj(x);
  const base = initialState();
  if (o.v !== 1) return base;
  const products: State['products'] = {};
  for (const [id, p] of Object.entries(obj(o.products))) {
    const ok = cleanProduct(id, p);
    if (ok) products[id] = ok;
  }
  const seen = new Set<string>();
  const items = arr(o.items).flatMap((x): Item[] => {
    const i = obj(x);
    const id = String(i.productId);
    const p = Object.hasOwn(products, id) ? products[id] : undefined;
    if (!p || seen.has(p.id)) return [];
    seen.add(p.id);
    return [only<Item>({ productId: p.id, qty: clampQty(p.sold, Number(i.qty) || 1), note: str(i.note, 120), done: i.done === true })];
  });
  const order = [...new Set(arr(o.sections).filter((s): s is SectionId => SECTION_IDS.includes(s as SectionId)))];
  const trips = arr(o.trips).flatMap((x): Trip[] => {
    const t = obj(x);
    const date = day(t.date);
    if (!date) return [];
    const bought = arr(t.items).map(obj).filter((i) => typeof i.productId === 'string' && int(i.qty, 1, 20_000))
      .map((i) => only({ productId: i.productId as string, qty: i.qty as number, paid: price(i.paid) }));
    return [{ date, items: bought, total: int(t.total, 0, 1e9) ?? 0, saved: int(t.saved, 0, 1e9) ?? 0 }];
  });
  return addStarterTiles(only<State>({
    v: 1, starter: int(o.starter, 0, 1e6) ?? 1, products, items, trips,
    sections: [...order, ...SECTION_IDS.filter((s) => !order.includes(s))],
    lang: o.lang === 'en' ? 'en' : 'pl',
    theme: o.theme === 'light' || o.theme === 'dark' ? o.theme : 'auto',
    text: o.text === 'large' ? 'large' : 'normal',
    backup: day(o.backup), snooze: day(o.snooze),
  }));
}

export function load(): State {
  const text = localStorage.getItem(KEY);
  if (!text) return initialState();
  try {
    return clean(JSON.parse(text));
  } catch {
    localStorage.setItem(KEY + '.broken', text); // never write over what could still be saved by hand
    return initialState();
  }
}

export function save(s: State): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
    return true;
  } catch {
    return false;
  }
}

/** Undefined when the file is not a Shopka backup. */
export function readBackup(text: string): State | undefined {
  try {
    const x = JSON.parse(text);
    return obj(x).v === 1 && obj(x).products ? clean(x) : undefined;
  } catch {
    return undefined;
  }
}
