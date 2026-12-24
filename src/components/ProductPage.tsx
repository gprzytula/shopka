import { useState } from 'preact/hooks';
import { placeName, sectionName, t } from '../i18n';
import { PLACE_IDS, SECTION_IDS } from '../lib/catalog';
import { PICTURES, pictureName, suggestPictures } from '../lib/icons';
import { addItem, defaultPlace, defaultQty, forgetProduct, getProduct, iconOf, itemOf, nameOf, patchItem, removeItem, setSold } from '../lib/ops';
import { back, editProduct, state, update } from '../state';
import type { Product, SectionId } from '../types';
import { BackBar, Icon, NumberField, PictureChoice, ProductPicture, Stepper, Switch } from './ui';

function OnList({ p }: { p: Product }) {
  const item = itemOf(state.value, p.id);
  if (!item) return <button type="button" class="main-btn" onClick={() => update((s) => addItem(s, p))}>{t('putOnList')}</button>;
  return (
    <section>
      <h2>{t('onList')}</h2>
      <div class="card">
        <div class="field"><span class="grow">{t('amount')}</span><Stepper p={p} qty={item.qty} onQty={(qty) => update((s) => patchItem(s, p.id, { qty }))} /></div>
        <label class="field"><span>{t('note')}</span>
          <input type="text" class="grow right" value={item.note ?? ''} placeholder={t('noteHint')} maxLength={120}
            onInput={(e) => { const note = e.currentTarget.value; update((s) => patchItem(s, p.id, { note: note.trim() ? note : undefined })); }} /></label>
        <button type="button" class="field link" onClick={() => update((s) => removeItem(s, p.id), t('removed', { x: nameOf(p, state.value.lang) }))}>{t('takeOff')}</button>
      </div>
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
              <NumberField label={<>{t('pack')}<small>{t('packHint')}</small></>} value={p.pack?.qty} max={100_000} onValue={(qty) => editProduct(p.id, (q) => {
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
      <Usual p={p} />
      <More p={p} /></>}
    </main>
  );
}
