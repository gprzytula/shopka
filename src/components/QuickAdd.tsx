import { useEffect, useRef, useState } from 'preact/hooks';
import { t } from '../i18n';
import { amountText, emojiOf, findKnown, findOrMake, nameOf, parseList, resolve, search, type Meant } from '../lib/ops';
import { fitAmount, parseTyped, type Typed } from '../lib/parse';
import { state } from '../state';
import type { Product } from '../types';
import { Icon } from './ui';

/** For a message: "Mleko, Chleb, Masło + 2" */
export const namesText = (all: Meant[]): string =>
  all.slice(0, 3).map((x) => nameOf(x.p, state.value.lang)).join(', ') + (all.length > 3 ? ` + ${all.length - 3}` : '');

/** One text box: type a thing with its amount, or several with commas, or tap a suggestion. */
export function QuickAdd({ onAdd, focus }: { onAdd: (all: Meant[]) => void; focus?: boolean }) {
  const [text, setText] = useState('');
  const [asking, setAsking] = useState(false);
  /** typed name → was the known product meant? */
  const [answers, setAnswers] = useState<ReadonlyMap<string, boolean>>(new Map());
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { if (focus) input.current?.focus(); }, []);

  const s = state.value;
  const lines = parseList(text);
  const many = lines.length > 1;
  const typed = lines[0] ?? parseTyped(text);
  const usable = /[\p{L}\p{N}]/u.test(typed.name);
  const all = !usable ? [] : (many ? lines : [typed]).map((l) => resolve(s, l));
  const open = (known: ReadonlyMap<string, boolean>) => all.find((x) => x.guess && !known.has(x.typed.name));

  const change = (next: string) => { setText(next); setAsking(false); setAnswers(new Map()); };
  const add = (list: Meant[]) => { onAdd(list); change(''); };
  const submit = (known = answers) => {
    if (!all.length) return;
    if (open(known)) { setAnswers(known); setAsking(true); return; }
    add(all.map((x) => (x.guess && known.get(x.typed.name) ? { p: x.guess, typed: x.typed } : x)));
  };

  const question = asking ? open(answers) : undefined;
  return (
    <form class="quick" onSubmit={(e) => { e.preventDefault(); submit(); }}>
      <div class="add">
        <input ref={input} type="text" value={text} placeholder={t('addHint')} aria-label={t('addHint')} autocomplete="off" enterkeyhint="done"
          maxLength={300} onInput={(e) => change(e.currentTarget.value)} />
        <button type="submit" aria-label={t('add')} disabled={!usable}><Icon name="plus" /></button>
      </div>
      {question ? (
        <div class="suggest card ask">
          <p role="alert">{t('didYouMean', { x: nameOf(question.guess!, s.lang) })}</p>
          <div class="pair">
            <button type="button" class="main-btn" onClick={() => submit(new Map(answers).set(question.typed.name, true))}>{t('yes')}</button>
            <button type="button" class="wide" onClick={() => submit(new Map(answers).set(question.typed.name, false))}>{t('noAdd', { x: question.typed.name })}</button>
          </div>
        </div>
      ) : many ? (
        <ul class="suggest card">
          {all.map((x, i) => <li class="row plain" key={i}><Line p={x.p} typed={x.typed} /></li>)}
          <li><button type="submit"><span class="emoji"><Icon name="plus" size={20} /></span>{t('addAll', { n: all.length })}</button></li>
        </ul>
      ) : usable && <Suggestions one={all[0]} whole={typed.whole} onPick={(x) => add([x])} />}
    </form>
  );
}

function Line({ p, typed }: { p: Product; typed: Typed }) {
  const { lang } = state.value;
  const qty = typed.amount && fitAmount(p, typed.amount).qty;
  const amount = qty ? amountText(p, qty, lang) : typed.amount && typed.amount.n !== 1 ? typed.amount.raw : '';
  return <><span class="emoji">{emojiOf(p)}</span><span class="name">{nameOf(p, lang)}</span>{amount && <b>{amount}</b>}</>;
}

function Suggestions({ one, whole, onPick }: { one: Meant; whole?: string; onPick: (x: Meant) => void }) {
  const s = state.value;
  const { typed } = one;
  // "7 da" may be the start of "7 days" as well as seven of something
  const byWhole: Meant[] = whole ? search(s, whole, 3, false).map((p) => ({ p, typed: { name: whole } })) : [];
  const found: Meant[] = search(s, typed.name).filter((p) => !byWhole.some((x) => x.p.id === p.id)).map((p) => ({ p, typed }));
  const exact = !!findKnown(s, typed.name);
  const fresh: Typed[] = [
    ...(exact ? [] : [typed]),
    ...(whole && one.p.id.startsWith('x-') && !s.products[one.p.id] ? [{ name: whole }] : []),
  ];
  return (
    <ul class="suggest card">
      {[...byWhole, ...found].map((x) => <li key={x.p.id}><button type="button" onClick={() => onPick(x)}><Line {...x} /></button></li>)}
      {fresh.map((x) => (
        <li key={'+' + x.name}><button type="button" onClick={() => onPick({ p: findOrMake(s, x.name), typed: x })}>
          <span class="emoji"><Icon name="plus" size={20} /></span>{t('addNew', { x: x.name })}</button></li>
      ))}
    </ul>
  );
}
