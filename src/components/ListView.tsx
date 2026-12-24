import { signal } from '@preact/signals';
import { useEffect, useState } from 'preact/hooks';
import { sectionName, shortDate, t } from '../i18n';
import { addDays, closing } from '../lib/days';
import { addAll, addItem, amountText, finish, getProduct, grouped, nameOf, parseList, patchItem, qtyText, type Meant } from '../lib/ops';
import { backupDue, runningOut } from '../lib/trips';
import { back, go, inbox, route, state, tab, today, update } from '../state';
import type { Item } from '../types';
import { Hamster, type Mood } from './Hamster';
import { namesText, QuickAdd } from './QuickAdd';
import { saveFile } from './Settings';
import { BackBar, Icon, ProductPicture, Round, Stepper } from './ui';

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
  const steps = !shop && !item.done; // the amount can be changed right here
  const amount = steps ? '' : shop ? amountText(p, item.qty, lang) : p.sold === 'pcs' && item.qty === 1 ? '' : qtyText(p, item.qty, lang);
  const small = [amount, item.note].filter(Boolean).join(', ');
  const body = (
    <span class="name">
      <span class="what">{name}</span>
      {shop ? <>{amount && <> <b class="qty">{amount}</b></>}{item.note && <span class="note">{item.note}</span>}</> : small && <small>{small}</small>}
    </span>
  );
  return (
    <li class={'row' + (item.done ? ' done' : '')}>
      <button type="button" class="check" role="checkbox" aria-checked={item.done} aria-label={shop && small ? `${name}, ${small}` : name} onClick={flip}>
        <span class="box">{item.done && <Icon name="check" size={20} />}</span>
        {shop && body}
      </button>
      {!shop && <button type="button" class="open" onClick={() => go('p/' + p.id)}>{body}</button>}
      {steps && <Stepper p={p} qty={item.qty} of={name} onQty={(qty) => update((s) => patchItem(s, p.id, { qty }))} />}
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

/** The one next step, always at the bottom: go to the shop, or end the shopping. */
function NextStep({ shop }: { shop?: boolean }) {
  const { n, m } = progress();
  if (!m) return null;
  return shop || n === m
    ? <button type="button" class="main-btn next" onClick={end} disabled={!n}>{t('finish')}</button>
    : <button type="button" class="main-btn next" onClick={() => go('shop')}><Icon name="basket" />{t('shop')}</button>;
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
      <main>
        <header class="top">
          {m ? <><Hamster mood={mood} cheeks={cheeks} size={56} /><h1>{title}</h1></> : <b class="brand">shopka</b>}
          <Round icon="text" label={t('textTitle')} onClick={() => go('text')} />
          <Round icon="settings" label={t('settings')} onClick={() => go('settings')} />
        </header>
        {!m && <div class="hero"><Hamster mood={first ? 'idle' : mood} cheeks={cheeks} /><div><h1>{title}</h1><p>{t(first ? 'firstText' : 'emptyText')}</p></div></div>}
        <ClosedNote />
        <InboxCard />
        <QuickAdd toList onAdd={addToList} />
        {!m && <button type="button" class={first ? 'main-btn' : 'wide'} onClick={() => tab('home')}>{t('checkHome')}</button>}
        <RunningOut />
        <Lines />
        <BackupNote />
      </main>
      <NextStep />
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
      <main class="shop">
        <div class="stay">
          <BackBar title={!m ? t('shopEmpty') : n === m ? t('fullTitle') : t('shopLeft', { n: m - n })}>
            <Hamster mood={mood} cheeks={cheeks} size={52} />
            <Round icon={adding ? 'x' : 'plus'} label={t(adding ? 'close' : 'add')} onClick={() => setAdding(!adding)} />
          </BackBar>
          {adding && <QuickAdd toList focus onAdd={(all) => { addToList(all); setAdding(false); }} />}
        </div>
        <Lines shop />
      </main>
      <NextStep shop />
    </>
  );
}
