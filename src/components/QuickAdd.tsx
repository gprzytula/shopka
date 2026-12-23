import { useState } from 'preact/hooks';
import { t } from '../i18n';
import { norm } from '../lib/norm';
import { emojiOf, findOrMake, nameOf, search } from '../lib/ops';
import { parseTyped, type Typed } from '../lib/parse';
import { state } from '../state';
import type { Product } from '../types';
import { Icon } from './ui';

/** One text box: type a thing with its amount, or tap a suggestion. */
export function QuickAdd({ onAdd, focus }: { onAdd: (p: Product, typed: Typed) => void; focus?: boolean }) {
  const [text, setText] = useState('');
  const s = state.value;
  const typed = parseTyped(text);
  const found = search(s, typed.name);
  const exact = found.some((p) => norm(nameOf(p, s.lang)) === norm(typed.name));
  const usable = /[\p{L}\p{N}]/u.test(typed.name);

  const add = (p: Product) => { onAdd(p, typed); setText(''); };
  return (
    <form class="quick" onSubmit={(e) => { e.preventDefault(); if (usable) add(findOrMake(s, typed.name)); }}>
      <div class="add">
        <input type="text" value={text} placeholder={t('addHint')} aria-label={t('addHint')} autofocus={focus} autocomplete="off" enterkeyhint="done"
          maxLength={100} onInput={(e) => setText(e.currentTarget.value)} />
        <button type="submit" aria-label={t('add')} disabled={!usable}><Icon name="plus" /></button>
      </div>
      {usable && (
        <ul class="suggest card">
          {found.map((p) => (
            <li key={p.id}><button type="button" onClick={() => add(p)}><span class="emoji">{emojiOf(p)}</span>{nameOf(p, s.lang)}</button></li>
          ))}
          {!exact && <li><button type="submit"><span class="emoji"><Icon name="plus" size={20} /></span>{t('addNew', { x: typed.name })}</button></li>}
        </ul>
      )}
    </form>
  );
}
