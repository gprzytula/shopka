import { useEffect, useRef, useState } from 'preact/hooks';
import { t } from '../i18n';
import { amountText, findKnown, findOrMake, iconOf, itemOf, nameOf, parseList, qtyText, resolve, search, type Meant } from '../lib/ops';
import { suggestPictures } from '../lib/icons';
import { fitAmount, parseTyped, type Typed } from '../lib/parse';
import { state } from '../state';
import type { Product } from '../types';
import { Icon, Picture, PictureChoice, ProductPicture } from './ui';

/** For a message: "Mleko, Chleb, Masło + 2" */
export const namesText = (all: Meant[]): string =>
  all.slice(0, 3).map((x) => nameOf(x.p, state.value.lang)).join(', ') + (all.length > 3 ? ` + ${all.length - 3}` : '');

/** Neither in the catalog nor saved yet. */
const isNew = (p: Product) => p.id.startsWith('x-') && !state.value.products[p.id];

/** One text box: type a thing with its amount, or several with commas, or tap a suggestion. `toList`: says what is on the list already. */
export function QuickAdd({ onAdd, focus, start = '', toList }: { onAdd: (all: Meant[]) => void; focus?: boolean; start?: string; toList?: boolean }) {
  const [text, setText] = useState(start);
  const [asking, setAsking] = useState(false);
  /** typed name → was the known product meant? */
  const [answers, setAnswers] = useState<ReadonlyMap<string, boolean>>(new Map());
  /** picked by hand for a new thing; without it the picture follows from the name */
  const [icon, setIcon] = useState<string>();
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { if (focus) input.current?.focus(); }, []);

  const s = state.value;
  const lines = parseList(text);
  const many = lines.length > 1;
  const typed = lines[0] ?? parseTyped(text);
  const usable = /[\p{L}\p{N}]/u.test(typed.name);
  const all = !usable ? [] : (many ? lines : [typed]).map((l) => resolve(s, l));
  const open = (known: ReadonlyMap<string, boolean>) => all.find((x) => x.guess && !known.has(x.typed.name));

  const change = (next: string) => { setText(next); setAsking(false); setAnswers(new Map()); if (!next.trim()) setIcon(undefined); };
  const add = (list: Meant[]) => {
    const one = list.length === 1 && list[0];
    onAdd(icon && one && isNew(one.p) ? [{ ...one, p: { ...one.p, icon } }] : list);
    change('');
    setIcon(undefined);
  };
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
          {all.map((x, i) => <li class="row plain" key={i}><Line p={x.p} typed={x.typed} toList={toList} /></li>)}
          <li><button type="submit"><span class="emoji"><Icon name="plus" size={20} /></span>{t('addAll', { n: all.length })}</button></li>
        </ul>
      ) : usable && <Suggestions one={all[0]} whole={typed.whole} onPick={(x) => add([x])} toList={toList} icon={icon} onIcon={setIcon} />}
    </form>
  );
}

function Line({ p, typed, toList }: { p: Product; typed: Typed; toList?: boolean }) {
  const { lang } = state.value;
  const item = toList ? itemOf(state.value, p.id) : undefined;
  const qty = typed.amount && fitAmount(p, typed.amount).qty;
  const amount = qty ? amountText(p, qty, lang) : typed.amount && typed.amount.n !== 1 ? typed.amount.raw : '';
  return <><ProductPicture p={p} /><span class="name">{nameOf(p, lang)}{item && <small>{item.done ? t('basket') : `${t('onList')}: ${qtyText(p, item.qty, lang)}`}</small>}</span>{amount && <b>{amount}</b>}</>;
}

function Suggestions({ one, whole, onPick, toList, icon, onIcon }: {
  one: Meant; whole?: string; onPick: (x: Meant) => void; toList?: boolean; icon?: string; onIcon: (icon: string) => void;
}) {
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
  const made = fresh.map((x) => ({ typed: x, p: findOrMake(s, x.name) }));
  const now = icon ?? (made[0] && iconOf(made[0].p, s.lang));
  // while many known things still fit, it is most likely one of them
  const choose = made.length > 0 && isNew(made[0].p) && byWhole.length + found.length < 3;
  return (
    <ul class="suggest card">
      {[...byWhole, ...found].map((x) => <li key={x.p.id}><button type="button" onClick={() => onPick(x)}><Line {...x} toList={toList} /></button></li>)}
      {made.map((x) => (
        <li key={'+' + x.typed.name}><button type="button" onClick={() => onPick(x)}>
          <Picture icon={(isNew(x.p) && icon) || iconOf(x.p, s.lang)} /><span class="name">{t('addNew', { x: x.typed.name })}</span><Icon name="plus" size={20} /></button></li>
      ))}
      {choose && (
        <li class="pick"><small>{t('pickPicture')}</small>
          <PictureChoice label={t('pickPicture')} icons={[...new Set([iconOf(made[0].p, s.lang), ...suggestPictures(typed.name, s.lang)])]} value={now} onPick={onIcon} /></li>
      )}
    </ul>
  );
}
