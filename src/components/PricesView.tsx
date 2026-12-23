import { useState } from 'preact/hooks';
import { money, shortDate, t } from '../i18n';
import { emojiOf, findKnown, findOrMake, nameOf, search, setProduct } from '../lib/ops';
import { activePromo, lowest } from '../lib/price';
import { go, state, today, update } from '../state';
import type { Product, Promo } from '../types';
import { Hamster } from './Hamster';
import { endsHint, Icon, Round } from './ui';

export function promoLabel(x: Promo): string {
  if (x.kind === 'price') return money(x.price!) + (x.min && x.min > 1 ? ` × ${x.min}` : '');
  if (x.kind === 'free') return `${x.buy} + ${x.free}`;
  return `2. −${x.percent}%`;
}

function Row({ p }: { p: Product }) {
  const x = activePromo(p, today.value);
  const ends = endsHint(p);
  const small = x && [x.until && !ends && t('until', { x: shortDate(x.until) }), x.card && t('cardShort')].filter(Boolean).join(', ');
  const strike = x?.kind === 'price' && (x.min ?? 1) === 1;
  return (
    <li class="row">
      <button type="button" class="open" onClick={() => go('p/' + p.id)}>
        <span class="emoji">{emojiOf(p)}</span>
        <span class="name">{nameOf(p, state.value.lang)}{ends && <small class="hint-text">{ends}</small>}{small && <small>{small}</small>}</span>
        <span class="price">
          {p.price ? (strike ? <s>{money(p.price)}</s> : <span>{money(p.price)}{p.sold === 'weight' && '/kg'}</span>) : !x && <small>{t('noPrice')}</small>}
          {x && <span class="tag">{promoLabel(x)}</span>}
        </span>
      </button>
    </li>
  );
}

export function PricesView() {
  const [text, setText] = useState('');
  const s = state.value;
  const q = text.trim();
  const byName = (a: Product, b: Product) => nameOf(a, s.lang).localeCompare(nameOf(b, s.lang), s.lang);
  const mine = Object.values(s.products).sort(byName);
  const promos = mine.filter((p) => activePromo(p, today.value));
  const found = q ? search(s, q, 30) : [];
  const exact = !!findKnown(s, q);
  const best = promos.some((p) => lowest(p, today.value)?.now);
  return (
    <main>
      <header class="top"><b class="brand">shopka</b><Round icon="settings" label={t('settings')} onClick={() => go('settings')} /></header>
      <div class="hero"><Hamster mood={best ? 'star' : 'idle'} cheeks={0.4} /><div><h1>{t('pricesTitle')}</h1><p>{t('pricesText')}</p></div></div>
      <div class="add"><input type="search" value={text} placeholder={t('searchPrices')} aria-label={t('searchPrices')} maxLength={60} onInput={(e) => setText(e.currentTarget.value)} /></div>
      {q ? (
        <ul class="card">
          {found.map((p) => <Row key={p.id} p={p} />)}
          {!exact && /[\p{L}\p{N}]/u.test(q) && (
            <li class="row"><button type="button" class="open" onClick={() => {
              const p = findOrMake(s, q);
              update((st) => setProduct(st, p));
              go('p/' + p.id);
            }}><span class="emoji"><Icon name="plus" size={20} /></span><span class="name">{t('addNew', { x: q })}</span></button></li>
          )}
        </ul>
      ) : (
        <>
          <button type="button" class="wide" onClick={() => go('trips')}>{t('trips')}</button>
          {promos.length > 0 && <section><h2>{t('onPromo')}</h2><ul class="card">{promos.map((p) => <Row key={p.id} p={p} />)}</ul></section>}
          <section><h2>{t('products')}</h2><ul class="card">{mine.filter((p) => !promos.includes(p)).map((p) => <Row key={p.id} p={p} />)}</ul></section>
        </>
      )}
    </main>
  );
}
