import type { Product } from '../types';

export interface Amount { n: number; unit: 'pcs' | 'g' | 'ml'; raw: string }
export interface Typed {
  name: string;
  amount?: Amount;
  note?: string;
  /** "7 days": the name, if the number at the start belongs to it */
  whole?: string;
}

const NUM = '(\\d+(?:[.,]\\d+)?)';
const UNITS = '(kg|dag|dkg|g|ml|l|szt|opak|op|pcs)';
const AFTER = new RegExp(`^(.+?)[\\s,:]+(?:[x×]\\s*)?${NUM}\\s*(?:${UNITS}\\.?|[x×])?$`, 'i');
const BEFORE = new RegExp(`^${NUM}\\s*(?:[x×]|${UNITS}\\.?)\\s+(.+)$`, 'i');
const COUNTED = /^(\d{1,2})\s+(\p{L}.*)$/u;

function amount(num: string, unit: string | undefined): Amount | undefined {
  const n = parseFloat(num.replace(',', '.'));
  if (!(n > 0)) return undefined;
  const raw = `${num} ${unit?.toLowerCase() ?? 'szt'}`;
  switch (unit?.toLowerCase()) {
    case 'kg': return { n: Math.round(n * 1000), unit: 'g', raw };
    case 'dag': case 'dkg': return { n: Math.round(n * 10), unit: 'g', raw };
    case 'g': return { n: Math.round(n), unit: 'g', raw };
    case 'l': return { n: Math.round(n * 1000), unit: 'ml', raw };
    case 'ml': return { n: Math.round(n), unit: 'ml', raw };
    // "mleko 3,2" is a kind of milk, not three and a bit of them
    default: return Number.isInteger(n) ? { n, unit: 'pcs', raw } : undefined;
  }
}

/** "mleko 2", "ser 300 g", "2x masło", "2 mleka", "chleb (krojony)" */
export function parseTyped(text: string): Typed {
  let s = text.replace(/\s+/g, ' ').trim();
  let note: string | undefined;
  const brackets = s.match(/^(.+?)\s*\(([^()]*)\)$/);
  if (brackets) { s = brackets[1]; note = brackets[2].trim() || undefined; }
  const base = (name: string, a?: Amount): Typed => ({ name: name.trim(), ...(a && { amount: a }), ...(note && { note }) });
  const after = s.match(AFTER);
  if (after) {
    const a = amount(after[2], after[3]);
    if (a) return base(after[1], a);
  }
  const before = s.match(BEFORE);
  if (before) {
    const a = amount(before[1], before[2]);
    if (a) return base(before[3], a);
  }
  const counted = s.match(COUNTED);
  if (counted) {
    const a = amount(counted[1], undefined);
    if (a) return { ...base(counted[2], a), whole: s };
  }
  return base(s);
}

export const MAX_PCS = 99;
export const MAX_GRAMS = 20000;
export const clampQty = (sold: Product['sold'], n: number): number =>
  sold === 'weight' ? Math.min(MAX_GRAMS, Math.max(10, Math.round(n))) : Math.min(MAX_PCS, Math.max(1, Math.round(n)));

/** Turns what was typed into an amount this product is counted in; what does not fit becomes a note. */
export function fitAmount(p: Pick<Product, 'sold' | 'pack'>, a: Amount): { qty?: number; note?: string } {
  if (p.sold === 'weight') return a.unit === 'g' ? { qty: clampQty('weight', a.n) } : { note: a.raw };
  if (a.unit === 'pcs') return { qty: clampQty('pcs', a.n) };
  if (p.pack?.unit === a.unit) return { qty: clampQty('pcs', Math.ceil(a.n / p.pack.qty)) };
  return { note: a.raw };
}

/** "4,99" or "4.99 zł" → 499; undefined when it is not a price. */
export function parsePrice(text: string): number | undefined {
  const m = text.replace(/zł/i, '').trim().match(/^(\d{1,5})(?:[.,](\d{1,2}))?$/);
  if (!m) return undefined;
  const g = +m[1] * 100 + +(m[2] ?? '0').padEnd(2, '0');
  return g > 0 ? g : undefined;
}
