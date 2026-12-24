import { signal } from '@preact/signals';
import { useEffect, useRef, useState } from 'preact/hooks';
import { money, sectionName, shortDate, t } from '../i18n';
import { addDays, closing } from '../lib/days';
import { addAll, addItem, amountText, finish, getProduct, grouped, nameOf, parseList, patchItem, qtyText, totals, unpricedBought, type Meant } from '../lib/ops';
import { cost, setPrice } from '../lib/price';
import { backupDue, runningOut } from '../lib/trips';
import { back, editProduct, go, inbox, route, state, tab, today, update } from '../state';
import type { Item } from '../types';
import { Hamster, type Mood } from './Hamster';
import { namesText, QuickAdd } from './QuickAdd';
import { saveFile } from './Settings';
import { BackBar, endsHint, Icon, LinePrice, PriceField, ProductPicture, promoHint, Round, Stepper } from './ui';

/**
 * Shop mode: a tapped row keeps its place (product id → is it shown in the basket) until nothing was
 * tapped for a moment. So a wrong tap is easy to fix, and rows do not move under the finger.
 */
const held = signal<ReadonlyMap<string, boolean>>(new Map());
const HOLD_MS = 2500;
/** The product whose price is being typed in shop mode. Until that is done, no row moves. */
const pricing = signal<string | null>(null);
let holding: ReturnType<typeof setTimeout> | undefined;
function release() {
  clearTimeout(holding);
  if (pricing.value) return;
  held.value = new Map();
}
function hold(item: Item) {
  clearTimeout(holding);
  if (!held.value.has(item.productId)) held.value = new Map(held.value).set(item.productId, item.done);
  holding = setTimeout(release, HOLD_MS);
}

function typePrice(id: string | null) {
  pricing.value = id;
  clearTimeout(holding);
  if (!id) holding = setTimeout(release, HOLD_MS);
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
  const steps = !shop && !item.done; // the amount can be changed right here
  const amount = steps ? '' : shop ? amountText(p, item.qty, lang) : p.sold === 'pcs' && item.qty === 1 ? '' : qtyText(p, item.qty, lang);
  const small = [amount, item.note].filter(Boolean).join(', ');
  const hints = item.done ? [] : [promoHint(p, item.qty), endsHint(p)].filter((x) => x !== undefined);
  const typing = shop && pricing.value === p.id;
  const close = () => typePrice(null);
  const body = (
    <>
      <span class="name">
        <span class="what">{name}</span>
        {shop ? <>{amount && <> <b class="qty">{amount}</b></>}{item.note && <span class="note">{item.note}</span>}</> : small && <small>{small}</small>}
        {steps && <LinePrice p={p} qty={item.qty} />}
        {hints.map((x) => <small key={x} class="hint-text">{x}</small>)}
      </span>
      {!shop && item.done && <LinePrice p={p} qty={item.qty} />}
    </>
  );
  return (
    <li class={'row' + (item.done ? ' done' : '')}>
      <button type="button" class="check" role="checkbox" aria-checked={item.done} aria-label={shop && small ? `${name}, ${small}` : name} onClick={flip}>
        <span class="box">{item.done && <Icon name="check" size={20} />}</span>
        {shop && body}
      </button>
      {!shop && <button type="button" class="open" onClick={() => go('p/' + p.id)}>{body}</button>}
      {steps && <Stepper p={p} qty={item.qty} of={name} onQty={(qty) => update((s) => patchItem(s, p.id, { qty }))} />}
      {shop && (
        <button type="button" class="cost" aria-label={t('priceOf', { x: name })} aria-expanded={typing} onClick={() => typePrice(typing ? null : p.id)}>
          {cost(p, item.qty, today.value) ? <LinePrice p={p} qty={item.qty} /> : <span class="no-price">zł</span>}
        </button>
      )}
      {typing && (
        <div class="typing">
          <PriceField p={p} focus label={`${t('normal')}, ${t(p.sold === 'weight' ? 'perKgShort' : 'perPieceShort')}`} onEnter={close}
            onPrice={(x) => editProduct(p.id, (q) => setPrice(q, x, today.value))} />
          <button type="button" class="chip" onClick={close}>{t('doneEditing')}</button>
        </div>
      )}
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
  const inShop = route.value === 'shop';
  if (unpricedBought(state.value).length) (inShop ? tab : go)('missing'); // `tab` takes the place of shop mode, so "back" is the list
  else if (inShop) back();
}

function Sum({ shop }: { shop?: boolean }) {
  const x = totals(state.value, today.value);
  const { n, m } = progress();
  const box = useRef<HTMLDivElement>(null);
  // its height depends on the texts and their size; messages and the last row stay above it
  useEffect(() => {
    const set = (h: number) => document.documentElement.style.setProperty('--sum', `${h}px`);
    if (!box.current) return set(0);
    const watch = new ResizeObserver(() => set(box.current?.offsetHeight ?? 0));
    watch.observe(box.current);
    return () => { watch.disconnect(); set(0); };
  }, [!m]);
  if (!m) return null;
  const small = [
    shop && x.basket > 0 && t('inBasket', { x: money(x.basket) }),
    !shop && x.saved > 0 && t('saving', { x: money(x.saved) }),
    x.total > 0 && x.unpriced > 0 && t('unpriced', { n: x.unpriced }),
  ].filter((s) => typeof s === 'string');
  return (
    <div class="sum" ref={box}>
      <div><p>{x.total > 0 && x.unpriced > 0 && <span>{t('atLeast')}</span>}<strong>{x.total ? money(x.total) : t('noPrices')}</strong></p>{small.map((s) => <span key={s}>{s}</span>)}</div>
      {shop || n === m
        ? <button type="button" onClick={end} disabled={!n}>{t('finish')}</button>
        : <button type="button" onClick={() => go('shop')}>{t('shop')}</button>}
    </div>
  );
}

/** One line when the shops are closed today or tomorrow. */
function ClosedNote() {
  const c = closing(today.value);
  if (!c) return null;
  const text = c.when === 'today' ? t('closedToday', { x: shortDate(c.opens) })
    : (c.early ? t('closedEarly') + ' ' : '') + (c.days > 1 ? t('closedLong', { x: shortDate(c.last) }) : t(c.sunday ? 'closedSunday' : 'closedDay'));
  return <p class="notice">{text}</p>;
}

function InboxCard() {
  const n = parseList(inbox.value).length;
  return n ? <div class="notice"><span class="grow">{t('inboxCard', { n })}</span><button type="button" class="chip" onClick={() => go('inbox')}>{t('look')}</button></div> : null;
}

function RunningOut() {
  const s = state.value;
  const all = runningOut(s, today.value);
  if (!all.length) return null;
  return (
    <div class="ending">
      <h2>{t('runningOut')}</h2>
      {all.map((p) => {
        const name = nameOf(p, s.lang);
        return <button type="button" class="chip" key={p.id} aria-label={`${t('add')}: ${name}`} onClick={() => update((st) => addItem(st, p), t('added', { x: name }))}><ProductPicture p={p} />{name}<Icon name="plus" size={16} /></button>;
      })}
    </div>
  );
}

function BackupNote() {
  const s = state.value;
  if (!backupDue(s, today.value)) return null;
  return (
    <section>
      <h2>{t('backup')}</h2>
      <p class="info">{s.backup ? t('backupLast', { x: shortDate(s.backup) }) : t('backupNever')} {t('backupWhy')}</p>
      <div class="pair">
        <button type="button" class="wide" onClick={saveFile}>{t('saveFile')}</button>
        <button type="button" class="wide" onClick={() => update((st) => ({ ...st, snooze: addDays(today.value, 7) }))}>{t('later')}</button>
      </div>
    </section>
  );
}

export function ListView() {
  const { n, m, mood, cheeks } = progress();
  const first = !m && !state.value.trips.length;
  const title = first ? t('firstTitle') : !m ? t('emptyTitle') : !n ? t('hungryTitle', { n: m }) : n < m ? t('chewTitle', { n, m }) : t('fullTitle');
  return (
    <>
      <main class="with-sum">
        <header class="top">
          {m ? <><Hamster mood={mood} cheeks={cheeks} size={56} /><h1>{title}</h1></> : <b class="brand">shopka</b>}
          <Round icon="text" label={t('textTitle')} onClick={() => go('text')} />
          <Round icon="settings" label={t('settings')} onClick={() => go('settings')} />
        </header>
        {!m && <div class="hero"><Hamster mood={first ? 'idle' : mood} cheeks={cheeks} /><div><h1>{title}</h1><p>{t(first ? 'firstText' : 'emptyText')}</p></div></div>}
        <ClosedNote />
        <InboxCard />
        <QuickAdd onAdd={addToList} />
        {!m && <button type="button" class={first ? 'main-btn' : 'wide'} onClick={() => tab('home')}>{t('checkHome')}</button>}
        <RunningOut />
        <Lines />
        <BackupNote />
      </main>
      <Sum />
    </>
  );
}

/** Large rows, nothing that changes the list by accident, and the screen stays on. */
export function ShopView() {
  const [adding, setAdding] = useState(false);
  useEffect(() => () => { pricing.value = null; release(); }, []);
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
