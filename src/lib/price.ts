import type { Product, Promo } from '../types';

export interface Cost { total: number; saved: number; promo: boolean }

/** The promotion, if it still runs and has all its numbers. */
export function activePromo(p: Product, today: string): Promo | undefined {
  const x = p.promo;
  if (!x || (x.until && x.until < today)) return undefined;
  switch (x.kind) {
    case 'price': return x.price ? x : undefined;
    case 'free': return p.price && p.sold === 'pcs' && x.buy && x.free ? x : undefined;
    case 'second': return p.price && p.sold === 'pcs' && x.percent ? x : undefined;
  }
}

/** What the amount costs in grosze. Undefined when there is no price for it. */
export function cost(p: Product, qty: number, today: string): Cost | undefined {
  const count = p.sold === 'weight' ? qty / 1000 : qty;
  const regular = p.price === undefined ? undefined : Math.round(p.price * count);
  const x = activePromo(p, today);
  let promo: number | undefined;
  if (x?.kind === 'price' && (p.sold === 'weight' || qty >= (x.min ?? 1))) promo = Math.round(x.price! * count);
  if (x?.kind === 'free') {
    const group = x.buy! + x.free!;
    promo = p.price! * (Math.floor(qty / group) * x.buy! + Math.min(qty % group, x.buy!));
  }
  if (x?.kind === 'second') {
    promo = Math.round(p.price! * (qty - (Math.floor(qty / 2) * x.percent!) / 100));
  }
  if (promo !== undefined && (regular === undefined || promo < regular)) {
    return { total: promo, saved: (regular ?? promo) - promo, promo: true };
  }
  return regular === undefined ? undefined : { total: regular, saved: 0, promo: false };
}

/** How many more pieces the promotion needs; 0 when the amount already fits. */
export function missingForPromo(p: Product, qty: number, today: string): number {
  const x = activePromo(p, today);
  if (!x || p.sold === 'weight') return 0;
  if (x.kind === 'price') return Math.max(0, (x.min ?? 1) - qty);
  if (x.kind === 'second') return qty % 2;
  const rest = qty % (x.buy! + x.free!);
  return rest >= x.buy! ? x.buy! + x.free! - rest : 0;
}

/** Price of one piece (or kg) when the promotion is used in full. */
export function promoUnitPrice(p: Product, today: string): number | undefined {
  const x = activePromo(p, today);
  if (!x) return undefined;
  if (x.kind === 'price') return x.price;
  if (x.kind === 'free') return Math.round((p.price! * x.buy!) / (x.buy! + x.free!));
  return Math.round(p.price! * (1 - x.percent! / 200));
}

/** Price per kg or litre, when the pack size is known. */
export function perUnit(p: Product, price: number | undefined): { price: number; unit: 'kg' | 'l' } | undefined {
  if (!price || p.sold === 'weight' || !p.pack) return undefined;
  return { price: Math.round((price * 1000) / p.pack.qty), unit: p.pack.unit === 'g' ? 'kg' : 'l' };
}

/** Remembers a price. A second change on the same day replaces the first, so typing leaves one point. */
export function remember(p: Product, price: number | undefined, promo: boolean, date: string): Product {
  const history = p.history.filter((h) => !(h.date === date && h.promo === promo));
  const last = history.filter((h) => h.promo === promo).at(-1);
  if (price && last?.price !== price) history.push({ date, price, promo });
  return { ...p, history: history.slice(-60) };
}

/** Sets or clears the normal price, and remembers it. */
export function setPrice(p: Product, price: number | undefined, date: string): Product {
  const { price: _, ...rest } = p;
  return remember(price ? { ...rest, price } : rest, price, false, date);
}

/** Does the running promotion end today or tomorrow? */
export function endsSoon(p: Product, today: string): 'today' | 'tomorrow' | undefined {
  const until = activePromo(p, today)?.until;
  if (!until) return undefined;
  if (until === today) return 'today';
  return Date.parse(until) - Date.parse(today) === 86_400_000 ? 'tomorrow' : undefined;
}

/** Prices from a single day say nothing about what is cheap. */
export const hasHistory = (p: Product): boolean => new Set(p.history.map((h) => h.date)).size > 1;

/** Lowest saved price; `now` = the running promotion is that price and it was dearer before. */
export function lowest(p: Product, today: string): { price: number; date: string; now: boolean } | undefined {
  if (!hasHistory(p)) return undefined;
  const min = p.history.reduce((a, b) => (b.price < a.price ? b : a));
  const dearer = p.history.some((h) => h.price > min.price);
  return dearer ? { price: min.price, date: min.date, now: promoUnitPrice(p, today) === min.price } : undefined;
}
