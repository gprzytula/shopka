import { useState } from 'preact/hooks';
import { sectionName, t } from '../i18n';
import { addAll, addNeeded, emojiOf, listText, nameOf, parseList, resolve, type Meant } from '../lib/ops';
import { back, clearInbox, inbox, say, state, update } from '../state';
import { BackBar, Choice, Round } from './ui';

export function TextPage() {
  const [side, setSide] = useState<'out' | 'in'>('out');
  return (
    <main>
      <BackBar title={t('textTitle')} />
      <Choice label={t('textTitle')} value={side} options={[['out', t('textOut')], ['in', t('textIn')]]} onPick={setSide} />
      {side === 'out' ? <Out /> : <In />}
    </main>
  );
}

function Out() {
  const s = state.value;
  if (!s.items.some((i) => !i.done)) return <p class="info">{t('textEmpty')}</p>;
  const text = listText(s, t('listTitle'), sectionName);
  const copy = () => (navigator.clipboard?.writeText(text) ?? Promise.reject()).then(() => say(t('copied')), () => say(t('copyFailed')));
  return (
    <>
      <p class="info">{t('textOutHint')}</p>
      <textarea class="card text" readOnly rows={Math.min(16, text.split('\n').length + 1)} aria-label={t('listTitle')} value={text} />
      <div class="pair">
        {'share' in navigator && <button type="button" class="main-btn" onClick={() => { navigator.share({ text }).catch(() => {}); }}>{t('send')}</button>}
        <button type="button" class="wide" onClick={copy}>{t('copy')}</button>
      </div>
    </>
  );
}

/** The list Przepisnik left for us. It is text from outside, so it is read like a pasted one. */
export function InboxPage() {
  return (
    <main>
      <BackBar title={t('inboxTitle')} />
      {parseList(inbox.value).length ? <Inbox key={inbox.value} /> : <p class="info">{t('inboxEmpty')}</p>}
    </main>
  );
}

function Inbox() {
  const { lines, found } = useFound(inbox.value);
  return (
    <>
      <p class="info">{t('inboxText')}</p>
      <button type="button" class="main-btn" disabled={!lines.length} onClick={() => { update((st) => addNeeded(st, lines), t('imported', { n: lines.length })); clearInbox(); back(); }}>{t('addToList')}</button>
      {found}
      <button type="button" class="wide danger" onClick={() => { clearInbox(); back(); }}>{t('skip')}</button>
    </>
  );
}

/** What a text means, shown as rows: a likely typo can be corrected and a row left out. */
function useFound(text: string) {
  /** typed names that were typos of a product we know */
  const [fixed, setFixed] = useState<ReadonlySet<string>>(new Set());
  const [dropped, setDropped] = useState<ReadonlySet<string>>(new Set());
  const s = state.value;
  const lines: Meant[] = parseList(text).map((l) => resolve(s, l)).filter((x) => !dropped.has(x.typed.name))
    .map((x) => (x.guess && fixed.has(x.typed.name) ? { p: x.guess, typed: x.typed } : x));
  const found = lines.length > 0 && (
    <>
      <h2>{t('found', { n: lines.length })}</h2>
      <ul class="card">
        {lines.map(({ p, typed, guess }, i) => (
          <li class="row plain" key={i}><span class="emoji">{emojiOf(p)}</span>
            <span class="name">{nameOf(p, s.lang)}{(typed.amount || typed.note) && <small>{[typed.amount?.raw, typed.note].filter(Boolean).join(', ')}</small>}
              {guess && <button type="button" class="chip" onClick={() => setFixed(new Set(fixed).add(typed.name))}>{t('didYouMean', { x: nameOf(guess, s.lang) })}</button>}</span>
            <Round icon="x" label={t('drop', { x: nameOf(p, s.lang) })} onClick={() => setDropped(new Set(dropped).add(typed.name))} />
          </li>
        ))}
      </ul>
    </>
  );
  return { lines, found, reset: () => setDropped(new Set()) };
}

function In() {
  const [text, setText] = useState('');
  const { lines, found, reset } = useFound(text);
  return (
    <>
      <p class="info">{t('textInHint')}</p>
      <textarea class="card text" rows={7} aria-label={t('textIn')} placeholder={t('textInExample')} value={text} maxLength={10000} onInput={(e) => { setText(e.currentTarget.value); reset(); }} />
      {lines.length > 0 && <button type="button" class="main-btn" onClick={() => { update((st) => addAll(st, lines), t('imported', { n: lines.length })); back(); }}>{t('addToList')}</button>}
      {found}
    </>
  );
}
