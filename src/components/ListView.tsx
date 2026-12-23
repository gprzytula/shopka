import { signal } from '@preact/signals';
import { useEffect, useState } from 'preact/hooks';
import { money, sectionName, t } from '../i18n';
import { addAll, amountText, finish, getProduct, grouped, nameOf, patchItem, qtyText, totals, type Meant } from '../lib/ops';
import { back, go, route, state, tab, today, update } from '../state';
import type { Item } from '../types';
import { Hamster, type Mood } from './Hamster';
import { namesText, QuickAdd } from './QuickAdd';
import { BackBar, Icon, LinePrice, promoHint, Round } from './ui';

/**
 * Shop mode: a tapped row keeps its place (product id → is it shown in the basket) until nothing was
 * tapped for a moment. So a wrong tap is easy to fix, and rows do not move under the finger.
 */
const held = signal<ReadonlyMap<string, boolean>>(new Map());
const HOLD_MS = 2500;
let holding: ReturnType<typeof setTimeout> | undefined;
function release() {
  clearTimeout(holding);
  held.value = new Map();
}
function hold(item: Item) {
  clearTimeout(holding);
  if (!held.value.has(item.productId)) held.value = new Map(held.value).set(item.productId, item.done);
  holding = setTimeout(release, HOLD_MS);
}

const addToList = (all: Meant[]) => update((s) => addAll(s, all), t('added', { x: namesText(all) }));

function Row({ item, shop }: { item: Item; shop?: boolean }) {
  const p = getProduct(state.value, item.productId);
  if (!p) return null;
  const name = nameOf(p, state.value.lang);
  const flip = () => {
    navigator.vibrate?.(15);
    if (shop) hold(item);
    update((s) => patchItem(s, p.id, { done: !item.done }), shop ? t(item.done ? 'unticked' : 'ticked', { x: name }) : undefined);
  };
  const { lang } = state.value;
  const amount = shop ? amountText(p, item.qty, lang) : p.sold === 'pcs' && item.qty === 1 ? '' : qtyText(p, item.qty, lang);
  const small = [amount, item.note].filter(Boolean).join(', ');
  const hint = item.done ? undefined : promoHint(p, item.qty);
  const body = (
    <>
      <span class="name">
        <span class="what">{name}</span>
        {shop ? <>{amount && <> <b class="qty">{amount}</b></>}{item.note && <span class="note">{item.note}</span>}</> : small && <small>{small}</small>}
        {hint && <small class="hint-text">{hint}</small>}
      </span>
      <LinePrice p={p} qty={item.qty} />
    </>
  );
  return (
    <li class={'row' + (item.done ? ' done' : '')}>
      <button type="button" class="check" role="checkbox" aria-checked={item.done} aria-label={shop && small ? `${name}, ${small}` : name} onClick={flip}>
        <span class="box">{item.done && <Icon name="check" size={20} />}</span>
        {shop && body}
      </button>
      {!shop && <button type="button" class="open" onClick={() => go('p/' + p.id)}>{body}</button>}
    </li>
  );
}

function Lines({ shop }: { shop?: boolean }) {
  const s = state.value;
  const inBasket = (i: Item) => (shop ? held.value.get(i.productId) : undefined) ?? i.done;
  const done = s.items.filter(inBasket);
  return (
    <>
      {grouped(s, inBasket).map(({ section, items }) => (
        <section key={section}>
          <h2>{sectionName(section)}</h2>
          <ul class="card">{items.map((i) => <Row key={i.productId} item={i} shop={shop} />)}</ul>
        </section>
      ))}
      {done.length > 0 && (
        <section>
          <h2>{t('basket')}</h2>
          <ul class="card">{done.map((i) => <Row key={i.productId} item={i} shop={shop} />)}</ul>
        </section>
      )}
    </>
  );
}

function progress() {
  const { items } = state.value;
  const m = items.length;
  const n = items.filter((i) => i.done).length;
  const mood: Mood = !m ? 'sleep' : !n ? 'hungry' : n < m ? 'chew' : 'happy';
  return { n, m, mood, cheeks: m ? n / m : 0.15 };
}

function end() {
  update((s) => finish(s, today.value), t('finished'));
  if (route.value === 'shop') back();
}

function Sum({ shop }: { shop?: boolean }) {
  const x = totals(state.value, today.value);
  const { n, m } = progress();
  if (!m) return null;
  const small = [
    shop && x.basket > 0 && t('inBasket', { x: money(x.basket) }),
    !shop && x.saved > 0 && t('saving', { x: money(x.saved) }),
    x.total > 0 && x.unpriced > 0 && t('unpriced', { n: x.unpriced }),
  ].filter((s) => typeof s === 'string');
  return (
    <div class="sum">
      <div><strong>{x.total ? money(x.total) : t('noPrices')}</strong>{small.map((s) => <span key={s}>{s}</span>)}</div>
      {shop || n === m
        ? <button type="button" onClick={end} disabled={!n}>{t('finish')}</button>
        : <button type="button" onClick={() => go('shop')}>{t('shop')}</button>}
    </div>
  );
}

export function ListView() {
  const { n, m, mood, cheeks } = progress();
  const title = !m ? t('emptyTitle') : !n ? t('hungryTitle', { n: m }) : n < m ? t('chewTitle', { n, m }) : t('fullTitle');
  const text = !m ? t('emptyText') : !n ? t('hungryText') : n < m ? t('chewText') : t('fullText');
  return (
    <>
      <main class="with-sum">
        <header class="top"><b class="brand">shopka</b>
          <Round icon="text" label={t('textTitle')} onClick={() => go('text')} />
          <Round icon="settings" label={t('settings')} onClick={() => go('settings')} />
        </header>
        <div class="hero"><Hamster mood={mood} cheeks={cheeks} /><div><h1>{title}</h1><p>{text}</p></div></div>
        <QuickAdd onAdd={addToList} />
        {!m && <button type="button" class="wide" onClick={() => tab('home')}>{t('checkHome')}</button>}
        <Lines />
      </main>
      <Sum />
    </>
  );
}

/** Large rows, nothing that changes the list by accident, and the screen stays on. */
export function ShopView() {
  const [adding, setAdding] = useState(false);
  useEffect(() => release, []);
  useEffect(() => {
    let lock: WakeLockSentinel | undefined;
    let gone = false;
    const ask = () => {
      if (document.hidden) return;
      navigator.wakeLock?.request('screen').then((l) => { if (gone) l.release(); else lock = l; }, () => {});
    };
    ask();
    document.addEventListener('visibilitychange', ask); // the phone drops the lock when the app is hidden
    return () => { gone = true; lock?.release(); document.removeEventListener('visibilitychange', ask); };
  }, []);
  const { n, m, mood, cheeks } = progress();
  return (
    <>
      <main class="with-sum shop">
        <div class="stay">
          <BackBar title={!m ? t('shopEmpty') : n === m ? t('fullTitle') : t('shopLeft', { n: m - n })}>
            <Hamster mood={mood} cheeks={cheeks} size={52} />
            <Round icon={adding ? 'x' : 'plus'} label={t(adding ? 'close' : 'add')} onClick={() => setAdding(!adding)} />
          </BackBar>
          {adding && <QuickAdd focus onAdd={(all) => { addToList(all); setAdding(false); }} />}
        </div>
        <Lines shop />
      </main>
      <Sum shop />
    </>
  );
}
