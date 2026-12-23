import { signal } from '@preact/signals';
import * as ops from './lib/ops';
import { KEY, load, save } from './lib/store';
import type { Product, State } from './types';

export const state = signal<State>(load());
export const saveFailed = signal(false);

const isoDay = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const today = signal(isoDay());

export interface Toast { text: string; undo?: State }
export const toast = signal<Toast | null>(null);
let timer: ReturnType<typeof setTimeout> | undefined;

export function say(text: string, undo?: State) {
  clearTimeout(timer);
  toast.value = { text, undo };
  timer = setTimeout(() => (toast.value = null), undo ? 6000 : 2500);
}

function put(next: State) {
  state.value = next;
  saveFailed.value = !save(next);
}

/** Changes the saved state. With a text, a message with "undo" is shown. */
export function update(fn: (s: State) => State, text?: string) {
  const before = state.value;
  const next = fn(before);
  if (next === before) return;
  put(next);
  if (text) say(text, before);
  else if (toast.value?.undo) toast.value = null; // undoing now would also lose this newer change
}

export function undo() {
  const to = toast.value?.undo;
  toast.value = null;
  if (to) put(to);
}

export const editProduct = (id: string, fn: (p: Product) => Product, text?: string) =>
  update((s) => {
    const p = ops.getProduct(s, id);
    return p ? ops.setProduct(s, fn(p)) : s;
  }, text);

// The app open twice (tab and installed): follow the other one instead of writing over it.
addEventListener('storage', (e) => {
  if (e.key === KEY) { state.value = load(); toast.value = null; }
  if (e.key === INBOX) readInbox();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) return;
  today.value = isoDay();
  readInbox();
});

/* ---- Przepisnik lives on the same address and leaves its shopping list here, as plain text ---- */

const INBOX = 'shopka.inbox';
export const inbox = signal('');
function readInbox() { inbox.value = localStorage.getItem(INBOX) ?? ''; }
export function clearInbox() {
  localStorage.removeItem(INBOX);
  inbox.value = '';
}
readInbox();

/* ---- Where we are: #/list #/home #/prices #/shop #/settings #/text #/missing #/trips #/inbox #/tile #/p/<id> ---- */

const read = () => location.hash.replace(/^#\/?/, '') || 'list';
export const route = signal(read());
const sync = () => { route.value = read(); if (route.value === 'inbox') readInbox(); };
addEventListener('popstate', sync);
addEventListener('hashchange', sync);

const depth = () => (history.state?.depth as number | undefined) ?? 0;
export function go(to: string) {
  if (to === route.value) return;
  history.pushState({ depth: depth() + 1 }, '', '#/' + to);
  sync();
}
/** Tabs replace each other, so the phone's back button leaves the app from any of them. */
export function tab(to: string) {
  history.replaceState({ depth: depth() }, '', '#/' + to);
  sync();
  scrollTo(0, 0);
}
export function back() {
  if (depth() > 0) history.back();
  else tab('list');
}
