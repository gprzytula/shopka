import { useState } from 'preact/hooks';
import { money, placeName, sectionName, shortDate, t } from '../i18n';
import { PLACE_IDS, SECTION_IDS } from '../lib/catalog';
import { PICTURES, pictureName, suggestPictures } from '../lib/icons';
import { addItem, defaultPlace, defaultQty, forgetProduct, getProduct, iconOf, itemOf, nameOf, patchItem, removeItem, setSold } from '../lib/ops';
import { parsePrice } from '../lib/parse';
import { activePromo, hasHistory, lowest, perUnit, promoUnitPrice, remember, setPrice } from '../lib/price';
import { back, editProduct, state, today, update } from '../state';
import type { PricePoint, Product, Promo, PromoKind, SectionId } from '../types';
import { Hamster } from './Hamster';
import { BackBar, Choice, endsHint, Field, Icon, LinePrice, PictureChoice, PriceField, ProductPicture, promoHint, showPrice, Stepper, Switch, wholeNumber } from './ui';

function OnList({ p }: { p: Product }) {
  const item = itemOf(state.value, p.id);
  if (!item) return <button type="button" class="main-btn" onClick={() => update((s) => addItem(s, p))}>{t('putOnList')}</button>;
  const hint = promoHint(p, item.qty);
  return (
    <section>
      <h2>{t('onList')}</h2>
      <div class="card">
        <div class="field"><Stepper p={p} qty={item.qty} onQty={(qty) => update((s) => patchItem(s, p.id, { qty }))} /><span class="grow" /><LinePrice p={p} qty={item.qty} /></div>
        {hint && <p class="hint-text pad">{hint}</p>}
        <label class="field"><span>{t('note')}</span>
          <input type="text" class="grow right" value={item.note ?? ''} placeholder={t('noteHint')} maxLength={120}
            onInput={(e) => { const note = e.currentTarget.value; update((s) => patchItem(s, p.id, { note: note.trim() ? note : undefined })); }} /></label>
        <button type="button" class="field link" onClick={() => update((s) => removeItem(s, p.id), t('removed', { x: nameOf(p, state.value.lang) }))}>{t('takeOff')}</button>
      </div>
    </section>
  );
}

/** Every change of a promotion goes through here, so the price history stays right. */
const setPromo = (id: string, promo: Promo | undefined) =>
  editProduct(id, (p) => {
    const { promo: _, ...rest } = p;
    const next: Product = promo ? { ...rest, promo } : rest;
    return remember(next, promoUnitPrice(next, today.value), true, today.value);
  });

function Prices({ p }: { p: Product }) {
  const x = p.promo;
  const on = activePromo(p, today.value);
  const unit = t(p.sold === 'weight' ? 'perKgShort' : 'perPieceShort');
  const small = (price: number | undefined) => {
    const per = perUnit(p, price);
    return per ? `${money(per.price)}/${per.unit}` : unit;
  };
  const patch = (change: Partial<Promo>) => setPromo(p.id, { ...x!, ...change });
  const start = (kind: PromoKind): Promo => ({
    kind, ...(x?.until && { until: x.until }), ...(x?.card && { card: true }),
    ...(kind === 'free' && { buy: 1, free: 1 }), ...(kind === 'second' && { percent: 50 }), ...(kind === 'price' && x?.price && { price: x.price }),
  });
  const kinds: ['none' | PromoKind, string][] = [['none', t('kNone')], ['price', t('kPrice')]];
  if (p.sold === 'pcs') kinds.push(['free', t('kFree')], ['second', t('kSecond')]);
  return (
    <section>
      <h2>{t('prices')}</h2>
      <div class="big">
        <PriceField p={p} onPrice={(price) => editProduct(p.id, (q) => setPrice(q, price, today.value))} />
        {x?.kind === 'price' && (
          <Field class="yellow" label={t('promo')} value={x.price} show={showPrice} parse={parsePrice} suffix="zł" inputMode="decimal" error={t('badPrice')} onValue={(price) => patch({ price })} />
        )}
      </div>
      <p class="under">{p.price ? small(p.price) : unit}{on && <> → <b>{money(promoUnitPrice(p, today.value)!)}</b> ({small(promoUnitPrice(p, today.value))})</>}</p>
      <h3>{t('promoKind')}</h3>
      <Choice label={t('promoKind')} value={x?.kind ?? 'none'} options={kinds} onPick={(k) => setPromo(p.id, k === 'none' ? undefined : start(k))} />
      {x && (
        <div class="card">
          {p.sold === 'pcs' && x.kind === 'price' && <Field label={t('promoMin')} value={x.min ?? 1} show={String} parse={wholeNumber(1, 99)} onValue={(min) => min && patch({ min })} />}
          {x.kind === 'free' && <Field label={t('promoBuy')} value={x.buy} show={String} parse={wholeNumber(1, 20)} onValue={(buy) => patch({ buy })} />}
          {x.kind === 'free' && <Field label={t('promoFree')} value={x.free} show={String} parse={wholeNumber(1, 20)} onValue={(free) => patch({ free })} />}
          {x.kind === 'second' && <Field label={t('promoPercent')} value={x.percent} show={String} parse={wholeNumber(1, 100)} suffix="%" onValue={(percent) => patch({ percent })} />}
          <label class="field"><span class="grow">{t('untilLabel')}</span>
            <input type="date" value={x.until ?? ''} onChange={(e) => patch({ until: e.currentTarget.value || undefined })} /></label>
          <Switch label={t('card')} on={!!x.card} onChange={(card) => patch({ card: card || undefined })} />
          {x.kind !== 'price' && !p.price && <p class="hint-text pad">{t('needsNormal')}</p>}
          {endsHint(p) && <p class="hint-text pad">{endsHint(p)}</p>}
          {x.until && x.until < today.value && <p class="hint-text pad">{t('promoOver')}</p>}
        </div>
      )}
    </section>
  );
}

function Chart({ points }: { points: PricePoint[] }) {
  const last = points.slice(-12);
  const prices = last.map((h) => h.price);
  const min = Math.min(...prices), max = Math.max(...prices);
  const at = last.map((h, i) => ({ x: 24 + (i * 252) / (last.length - 1), y: 72 - ((h.price - min) / (max - min || 1)) * 44, h }));
  const lo = prices.lastIndexOf(min), hi = prices.indexOf(max);
  const anchor = (i: number) => (i === 0 ? 'start' : i === last.length - 1 ? 'end' : 'middle');
  const edge = (i: number) => (i === 0 ? at[i].x - 8 : i === last.length - 1 ? at[i].x + 8 : at[i].x);
  return (
    <svg class="chart" viewBox="0 0 300 116" role="img" aria-label={last.map((h) => `${shortDate(h.date)}: ${money(h.price)}`).join(', ')}>
      <path d={'M' + at.map((a) => `${a.x} ${a.y}`).join('L')} />
      {at.map((a, i) => <circle key={i} cx={a.x} cy={a.y} r="5" class={a.h.promo ? 'p' : ''} />)}
      <text x={edge(hi)} y={at[hi].y - 11} text-anchor={anchor(hi)}>{money(max)}</text>
      {min !== max && <text x={edge(lo)} y={at[lo].y + 20} text-anchor={anchor(lo)}>{money(min)}</text>}
      <text x="16" y="112" class="d">{shortDate(last[0].date)}</text>
      <text x="284" y="112" class="d" text-anchor="end">{shortDate(last.at(-1)!.date)}</text>
    </svg>
  );
}

function History({ p }: { p: Product }) {
  if (!hasHistory(p)) return null;
  const low = lowest(p, today.value);
  return (
    <section>
      <h2>{t('history')}</h2>
      <div class="card"><Chart points={p.history} /></div>
      {low && (
        <div class="best">
          {low.now && <Hamster mood="star" cheeks={1} size={56} />}
          <span>{low.now ? t('best') : t('bestWas', { x: money(low.price), d: shortDate(low.date) })}</span>
        </div>
      )}
    </section>
  );
}

function Usual({ p }: { p: Product }) {
  return (
    <section>
      <h2>{t('home')}</h2>
      <div class="card">
        <Switch label={t('usual')} hint={t('usualHint')} on={!!p.usual} onChange={(on) => editProduct(p.id, (q) => {
          const { usual: _, ...rest } = q;
          return on ? { ...rest, usual: { qty: itemOf(state.value, q.id)?.qty ?? defaultQty(q), place: defaultPlace(q) } } : rest;
        })} />
        {p.usual && (
          <>
            <div class="field"><span class="grow">{t('usualQty')}</span><Stepper p={p} qty={p.usual.qty} onQty={(qty) => editProduct(p.id, (q) => ({ ...q, usual: { ...q.usual!, qty } }))} /></div>
            <label class="field"><span class="grow">{t('place')}</span>
              <select value={p.usual.place} onChange={(e) => { const place = PLACE_IDS.find((x) => x === e.currentTarget.value)!; editProduct(p.id, (q) => ({ ...q, usual: { ...q.usual!, place } })); }}>
                {PLACE_IDS.map((x) => <option key={x} value={x}>{placeName(x)}</option>)}
              </select></label>
          </>
        )}
      </div>
    </section>
  );
}

/** Rarely changed, so folded. */
function More({ p }: { p: Product }) {
  return (
    <details class="more">
      <summary class="wide">{t('moreSettings')}<Icon name="down" size={20} /></summary>
      <section>
        <h2>{t('details')}</h2>
        <div class="card">
          <label class="field"><span>{t('name')}</span>
            <input type="text" class="grow right" value={nameOf(p, state.value.lang)} maxLength={60}
              onChange={(e) => {
                const name = e.currentTarget.value.trim();
                if (name) editProduct(p.id, (q) => ({ ...q, name }));
                else e.currentTarget.value = nameOf(p, state.value.lang);
              }} /></label>
          <label class="field"><span class="grow">{t('section')}</span>
            <select value={p.section} onChange={(e) => { const section = e.currentTarget.value as SectionId; editProduct(p.id, (q) => ({ ...q, section })); }}>
              {SECTION_IDS.map((x) => <option key={x} value={x}>{sectionName(x)}</option>)}
            </select></label>
          <label class="field"><span class="grow">{t('sold')}<small>{t('soldNote')}</small></span>
            <select value={p.sold} onChange={(e) => { const sold = e.currentTarget.value as Product['sold']; update((s) => setSold(s, p.id, sold), t('soldChanged')); }}>
              <option value="pcs">{t('soldPcs')}</option><option value="weight">{t('soldWeight')}</option>
            </select></label>
          {p.sold === 'pcs' && (
            <div class="field pack">
              <Field label={t('pack')} value={p.pack?.qty} show={String} parse={wholeNumber(1, 100000)} onValue={(qty) => editProduct(p.id, (q) => {
                const { pack, ...rest } = q;
                return qty ? { ...rest, pack: { qty, unit: pack?.unit ?? 'g' } } : rest;
              })} />
              <select aria-label={t('pack')} value={p.pack?.unit ?? 'g'} disabled={!p.pack} onChange={(e) => { const unit = e.currentTarget.value as 'g' | 'ml'; editProduct(p.id, (q) => (q.pack ? { ...q, pack: { ...q.pack, unit } } : q)); }}>
                <option value="g">g</option><option value="ml">ml</option>
              </select>
            </div>
          )}
        </div>
      </section>
      {state.value.products[p.id] && (
        <button type="button" class="wide danger" onClick={() => { update((s) => forgetProduct(s, p.id), t('removed', { x: nameOf(p, state.value.lang) })); back(); }}>{t('forget')}</button>
      )}
    </details>
  );
}

/** Every picture there is: first those that fit the name, then all by shop section. */
function Pictures({ p, onDone }: { p: Product; onDone: () => void }) {
  const { lang } = state.value;
  const now = iconOf(p, lang);
  const pick = (icon?: string) => {
    if (icon !== now) editProduct(p.id, ({ icon: _, ...rest }) => (icon ? { ...rest, icon } : rest), t('pictureChanged', { x: icon ? pictureName(icon, lang) : nameOf(p, lang) }));
    onDone();
  };
  const all = SECTION_IDS.map((id) => ({ title: sectionName(id), icons: PICTURES.filter((x) => x.section === id).map((x) => x.icon) }));
  return (
    <section>
      <h2>{t('pickPicture')}</h2>
      {[{ title: t('pictureFits'), icons: suggestPictures(nameOf(p, lang), lang) }, ...all].map(({ title, icons }) => (
        <div key={title}><h3>{title}</h3><div class="card"><PictureChoice label={title} icons={icons} value={now} onPick={pick} /></div></div>
      ))}
      {p.icon && <button type="button" class="wide new" onClick={() => pick()}>{t('pictureAuto')}</button>}
    </section>
  );
}

export function ProductPage({ id }: { id: string }) {
  const [picking, setPicking] = useState(false);
  const p = getProduct(state.value, id);
  if (!p) return <main><BackBar title={t('gone')} /></main>;
  return (
    <main>
      <BackBar title={nameOf(p, state.value.lang)}>
        <button type="button" class="picture" aria-label={t('changePicture')} title={t('changePicture')} aria-expanded={picking} onClick={() => setPicking(!picking)}>
          <ProductPicture p={p} /><span class="edit"><Icon name={picking ? 'x' : 'pencil'} size={16} /></span></button>
      </BackBar>
      {picking ? <Pictures p={p} onDone={() => { setPicking(false); scrollTo(0, 0); }} /> : <>
      <OnList p={p} />
      <Prices p={p} />
      <History p={p} />
      <Usual p={p} />
      <More p={p} /></>}
    </main>
  );
}
