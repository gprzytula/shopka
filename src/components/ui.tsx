import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { money, t } from '../i18n';
import { pictureName } from '../lib/icons';
import { iconOf, qtyText } from '../lib/ops';
import { clampQty, parsePrice } from '../lib/parse';
import { activePromo, cost, endsSoon, missingForPromo } from '../lib/price';
import { back, state, today } from '../state';
import type { Product } from '../types';
import { ART } from './art';

const PATHS = {
  back: 'M15 5l-7 7 7 7',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  basket: 'M4 10h16l-1.500 9.500h-13zM8.500 10l3-6M15.500 10l-3-6',
  basketFull: 'M4 10h16l-1.500 9.500h-13zM8.500 10l3-6M15.500 10l-3-6M9.500 14.500l2 2 3.500-3.500',
  pencil: 'M5 19l1-4L16 5l3 3L9 18zM14 7l3 3',
  check: 'M5 12.500l4.500 4.500L19 7.500',
  up: 'M6 15l6-6 6 6',
  down: 'M6 9l6 6 6-6',
  x: 'M6 6l12 12M18 6L6 18',
};
type IconName = keyof typeof PATHS;
export const Icon = ({ name, size = 24 }: { name: IconName; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d={PATHS[name]} />
  </svg>
);

/** A coloured picture for a place in the app, not for an action: those stay plain lines. */
export const Drawing = ({ name, size = 28 }: { name: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">{ART[name]()}</svg>
);

/** The picture of a thing: an emoji or our own drawing, on a light plate, so it is clear on any background. */
export const Picture = ({ icon }: { icon: string }) => (
  <span class="emoji pic" aria-hidden="true">{ART[icon] ? <svg viewBox="0 0 48 48">{ART[icon]()}</svg> : icon}</span>
);
export const ProductPicture = ({ p }: { p: Product }) => <Picture icon={iconOf(p, state.value.lang)} />;

export const PictureChoice = ({ icons, value, onPick, label }: { icons: string[]; value: string; onPick: (icon: string) => void; label: string }) => (
  <div class="pictures" role="group" aria-label={label}>
    {icons.map((x) => (
      <button type="button" key={x} aria-pressed={x === value} aria-label={pictureName(x, state.value.lang)} title={pictureName(x, state.value.lang)} onClick={() => onPick(x)}><Picture icon={x} /></button>
    ))}
  </div>
);

export const Round = ({ icon, label, onClick, disabled }: { icon: IconName | 'settings' | 'text'; label: string; onClick: () => void; disabled?: boolean }) => (
  <button type="button" class="round" aria-label={label} title={label} onClick={onClick} disabled={disabled}>
    {icon === 'settings' || icon === 'text' ? <Drawing name={'ui-' + icon} /> : <Icon name={icon} />}</button>
);

/** − amount +. `of` names the product where there are many of these; there one piece is just "1". */
export function Stepper({ p, qty, onQty, of }: { p: Product; qty: number; onQty: (n: number) => void; of?: string }) {
  const step = p.sold === 'weight' ? 100 : 1;
  const label = (key: 'less' | 'more') => (of ? `${of}: ${t(key).toLowerCase()}` : t(key));
  return (
    <span class="stepper">
      <Round icon="minus" label={label('less')} disabled={qty <= step} onClick={() => onQty(clampQty(p.sold, Math.max(step, qty - step)))} />
      <b aria-live="polite">{of && p.sold === 'pcs' ? qty : qtyText(p, qty, state.value.lang)}</b>
      <Round icon="plus" label={label('more')} onClick={() => onQty(clampQty(p.sold, qty + step))} />
    </span>
  );
}

export const BackBar = ({ title, children }: { title: string; children?: ComponentChildren }) => (
  <header class="top"><Round icon="back" label={t('back')} onClick={back} /><h1>{title}</h1>{children}</header>
);

export function Choice<T extends string>({ label, value, options, onPick }: { label: string; value: T; options: [T, string][]; onPick: (v: T) => void }) {
  return (
    <div class="chips" role="group" aria-label={label}>
      {options.map(([v, text]) => (
        <button type="button" key={v} class="chip" aria-pressed={v === value} onClick={() => onPick(v)}>{text}</button>
      ))}
    </div>
  );
}

export const Switch = ({ label, hint, on, onChange }: { label: string; hint?: string; on: boolean; onChange: (on: boolean) => void }) => (
  <label class="field"><span class="grow">{label}{hint && <small>{hint}</small>}</span>
    <input type="checkbox" class="tick" checked={on} onChange={(e) => onChange(e.currentTarget.checked)} /></label>
);

/** A text field that keeps what is typed and passes on only what `parse` accepts (null = empty). */
export function Field<T>({ label, value, show, parse, onValue, suffix, error, ...rest }: {
  label: ComponentChildren; value: T | undefined; show: (v: T) => string; parse: (s: string) => T | undefined;
  onValue: (v: T | undefined) => void; suffix?: string; error?: string; inputMode?: 'decimal' | 'numeric'; class?: string;
  /** put the cursor here at once */
  focus?: boolean;
  /** instead of only closing the keyboard */
  onEnter?: (input: HTMLInputElement) => void;
}) {
  const [text, setText] = useState(value === undefined ? '' : show(value));
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!rest.focus) return;
    input.current?.focus();
    input.current?.scrollIntoView({ block: 'center' }); // not behind the total at the bottom
  }, []);
  useEffect(() => { if (!busy) setText(value === undefined ? '' : show(value)); }, [value, busy]);
  const bad = text.trim() !== '' && parse(text) === undefined;
  return (
    <label class={'num ' + (rest.class ?? '')}>
      <span>{label}</span>
      <span class="num-in">
        <input ref={input} type="text" inputMode={rest.inputMode ?? 'numeric'} value={text} aria-invalid={bad} autocomplete="off" enterkeyhint="done"
          onFocus={(e) => { setBusy(true); e.currentTarget.select(); }}
          onBlur={() => setBusy(false)}
          onKeyDown={(e) => { if (e.key === 'Enter') (rest.onEnter ?? ((el) => el.blur()))(e.currentTarget); }}
          onInput={(e) => {
            const s = e.currentTarget.value;
            setText(s);
            const v = s.trim() === '' ? undefined : parse(s);
            if (v !== undefined || s.trim() === '') onValue(v);
          }} />
        {suffix && <small>{suffix}</small>}
      </span>
      {bad && error && <small class="err">{error}</small>}
    </label>
  );
}
export const wholeNumber = (min: number, max: number) => (s: string) => {
  const n = /^\d+$/.test(s.trim()) ? +s : NaN;
  return n >= min && n <= max ? n : undefined;
};

/** The price of a line: what we pay, and crossed out what it would normally be. */
export function LinePrice({ p, qty }: { p: Product; qty: number }) {
  const c = cost(p, qty, today.value);
  if (!c) return null;
  return (
    <span class="price">
      {c.saved > 0 && <s>{money(c.total + c.saved)}</s>}
      {c.promo ? <span class="tag">{money(c.total)}</span> : money(c.total)}
    </span>
  );
}

export function endsHint(p: Product): string | undefined {
  const when = endsSoon(p, today.value);
  return when && t(when === 'today' ? 'endsToday' : 'endsTomorrow');
}

export const showPrice = (g: number) => (g / 100).toFixed(2).replace('.', state.value.lang === 'en' ? '.' : ',');

/** The normal price of a product, per piece or per kg. */
export const PriceField = ({ p, onPrice, ...rest }: {
  p: Product; onPrice: (price: number | undefined) => void; label?: ComponentChildren; suffix?: string; focus?: boolean; onEnter?: (input: HTMLInputElement) => void;
}) => (
  <Field label={t('normal')} suffix="zł" {...rest} value={p.price} show={showPrice} parse={parsePrice} inputMode="decimal" error={t('badPrice')} onValue={onPrice} />
);

export function promoHint(p: Product, qty: number): string | undefined {
  const n = missingForPromo(p, qty, today.value);
  return n ? t(activePromo(p, today.value)?.kind === 'free' ? 'moreForFree' : 'moreForPromo', { n }) : undefined;
}
