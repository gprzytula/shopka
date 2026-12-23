import { useState } from 'preact/hooks';
import { sectionName, t } from '../i18n';
import { emojiOf, findOrMake, importList, listText, nameOf, parseList } from '../lib/ops';
import { back, say, state, update } from '../state';
import { BackBar, Choice } from './ui';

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

function In() {
  const [text, setText] = useState('');
  const s = state.value;
  const lines = parseList(text);
  return (
    <>
      <p class="info">{t('textInHint')}</p>
      <textarea class="card text" rows={7} aria-label={t('textIn')} placeholder={t('textInExample')} value={text} maxLength={10000} onInput={(e) => setText(e.currentTarget.value)} />
      {lines.length > 0 && (
        <>
          <button type="button" class="main-btn" onClick={() => { update((st) => importList(st, lines), t('imported', { n: lines.length })); back(); }}>{t('addToList')}</button>
          <h2>{t('found', { n: lines.length })}</h2>
          <ul class="card">
            {lines.map((l, i) => {
              const p = findOrMake(s, l.name);
              return <li class="row plain" key={i}><span class="emoji">{emojiOf(p)}</span><span class="name">{nameOf(p, s.lang)}{(l.amount || l.note) && <small>{[l.amount?.raw, l.note].filter(Boolean).join(', ')}</small>}</span></li>;
            })}
          </ul>
        </>
      )}
    </>
  );
}
