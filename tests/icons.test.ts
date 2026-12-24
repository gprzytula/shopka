import { describe, expect, it } from 'vitest';
import { ART } from '../src/components/art';
import { CATALOG, SECTIONS } from '../src/lib/catalog';
import { guessPicture, isPicture, PICTURES, suggestPictures } from '../src/lib/icons';
import * as o from '../src/lib/ops';
import { clean } from '../src/lib/store';

const drawn = (icon: string) => /^[a-z]/.test(icon);

describe('pictures', () => {
  it('no two products share one', () => {
    const by = Map.groupBy(CATALOG, (c) => c.icon);
    expect([...by.values()].filter((x) => x.length > 1).map((x) => x.map((c) => c.pl))).toEqual([]);
  });
  it('every drawing exists, and every drawing is used', () => {
    const used = [...PICTURES.map((x) => x.icon), ...Object.values(SECTIONS).map((x) => x.icon)].filter(drawn);
    expect(used.filter((x) => !Object.hasOwn(ART, x))).toEqual([]);
    expect(Object.keys(ART).filter((x) => !x.startsWith('ui-') && !used.includes(x))).toEqual([]);
    for (const [name, draw] of Object.entries(ART)) expect(draw(), name).toBeTruthy();
  });
  it('has no emoji that an older Android does not know', () => {
    // Emoji 13 and later (Android 11+); what is newer needs a drawing
    const tooNew = /[\u{1F6D6}-\u{1F6DF}\u{1F6FB}\u{1F6FC}\u{1F978}\u{1F9CC}\u{1FA74}-\u{1FA77}\u{1FA7B}-\u{1FA7F}\u{1FA83}-\u{1FA8F}\u{1FA96}-\u{1FAFF}\u{1F90C}\u{1F972}\u{1F977}\u{1F9A3}\u{1F9A4}\u{1F9AB}-\u{1F9AD}\u{1F9CB}]/u;
    expect(PICTURES.map((x) => x.icon).filter((x) => tooNew.test(x))).toEqual([]);
  });
  it('has names to find and read them', () => {
    for (const x of PICTURES) expect(x.pl[0] && x.en[0], x.icon).toBeTruthy();
  });
});

describe('a picture for a new thing', () => {
  it('follows from its name', () => {
    const pl = {
      'Szampon dla dzieci': 'shampoo', 'Mleko bez laktozy': 'milk', 'Baterie AA': '🔋', 'krem do rąk': 'hand-cream', 'Krem nawilżający': 'body-lotion',
      'Pasta do butów': '👟', 'pasta jajeczna': 'spread', 'Sos pomidorowy': 'sauce-jar', 'Jogurt bez cukru': 'yogurt', 'Pieluchy 4': 'diapers', 'ziemia do kwiatów': 'soil',
      'Płyn do kąpieli': '🛁', 'żarówki LED': '💡', 'Kakao': '☕', 'Gouda w plastrach': '🧀', 'Xyz': '',
    };
    expect(Object.fromEntries(Object.keys(pl).map((n) => [n, guessPicture(n, 'pl') ?? '']))).toEqual(pl);
    expect(guessPicture('Pasta for soup', 'en')).toBe('🍝');
    expect(guessPicture('Hand cream', 'en')).toBe('hand-cream');
  });
  it('always has some to choose from, the best first', () => {
    expect(suggestPictures('karma dla psa', 'pl')[0]).toBe('🐶');
    for (const name of ['', 'xyz', 'płyn do prania', 'ser']) {
      const all = suggestPictures(name, 'pl');
      expect(new Set(all).size, name).toBe(12);
      expect(all.every(isPicture), name).toBe(true);
    }
  });
  it('one chosen by hand wins and is saved; nonsense is not', () => {
    const p = { ...o.findOrMake(o.initialState(), 'Baterie'), icon: '🎁' };
    const s = o.setProduct(o.initialState(), p);
    expect(o.iconOf(p, 'pl')).toBe('🎁');
    expect(clean(JSON.parse(JSON.stringify(s)))).toEqual(s);
    for (const icon of ['constructor', 'ui-list', '<svg>', 5]) {
      expect(clean({ ...s, products: { [p.id]: { ...p, icon } } }).products[p.id].icon).toBeUndefined();
    }
  });
});
