import { norm } from './norm';

/* Finding a known name in what was typed: "mleka" is Mleko, "mlecko" most likely too. */

// ponytail: endings, not a dictionary. Words that change inside ("cukru", "octu") are not understood; add them as other names.
const ENDING = /^(.{3,}?)(?:i?(?:ego|ej|ych|ich|ymi|imi|ami|ach|ow|om|em|a|e|u|y|o)|i)$/;
const word = (w: string): string =>
  (/..[^aeiouy]ek$/.test(w) ? w.slice(0, -2) + 'k' : w.match(ENDING)?.[1] ?? w); // "bułek" stands next to "bułki"

/** The part of a name that stays when it is counted: "Jogurty naturalne" → "jogurt naturaln". */
export const stem = (name: string): string => norm(name).split(' ').map(word).join(' ');

/** How many letters are wrong, missing, extra or swapped. */
export function typos(a: string, b: string): number {
  let before: number[] = [];
  let last = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], before[j - 2] + 1);
    }
    before = last;
    last = row;
  }
  return last[b.length];
}

const digits = (s: string) => s.replace(/\D/g, '');

/** Typos between two names, or undefined when they are simply different words. */
export function typoDistance(typed: string, name: string): number | undefined {
  const a = norm(typed);
  const b = norm(name);
  // "śmietana 12%" is not a mistyped "śmietana 18%"; in short words the first letter is rarely wrong
  if (a.length < 4 || digits(a) !== digits(b) || (a.length < 6 && a[0] !== b[0])) return undefined;
  const [sa, sb] = [stem(a), stem(b)];
  const d = Math.min(typos(a, b), sa.length > 3 && sb.length > 3 ? typos(sa, sb) : 9);
  return d <= (a.length < 8 ? 1 : 2) ? d : undefined;
}
