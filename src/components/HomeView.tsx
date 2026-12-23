import { useState } from 'preact/hooks';
import { placeName, t } from '../i18n';
import { PLACE_IDS, SECTIONS } from '../lib/catalog';
import { allAtHome, allMissing, defaultQty, emojiOf, itemOf, nameOf, qtyText, setProduct, tiles, toggleTile } from '../lib/ops';
import { fitAmount } from '../lib/parse';
import type { State } from '../types';
import { back, go, state, update } from '../state';
import { Hamster } from './Hamster';
import { namesText, QuickAdd } from './QuickAdd';
import { BackBar, Icon, Round } from './ui';

export function HomeView() {
  const [editing, setEditing] = useState(false);
  const s = state.value;
  const all = tiles(s);
  const missing = all.filter((p) => itemOf(s, p.id)).length;
  return (
    <main>
      <header class="top"><b class="brand">shopka</b>
        <button type="button" class="chip" aria-pressed={editing} onClick={() => setEditing(!editing)}>{t(editing ? 'doneEditing' : 'editTiles')}</button>
        <Round icon="settings" label={t('settings')} onClick={() => go('settings')} />
      </header>
      <div class="hero">
        <Hamster mood={missing ? 'hungry' : 'happy'} cheeks={all.length ? 1 - missing / all.length : 0} />
        <div><h1>{t(missing || !all.length ? 'homeTitle' : 'homeFull')}</h1><p>{t(editing ? 'editTilesText' : 'homeText')}</p></div>
      </div>
      {!editing && (
        <div class="pair">
          <button type="button" class="main-btn" onClick={() => update(allMissing, t('allMissingDone'))}>{t('allMissing')}</button>
          <button type="button" class="wide" onClick={() => update(allAtHome, t('allHereDone'))}>{t('allHere')}</button>
        </div>
      )}
      {PLACE_IDS.map((place) => {
        const here = all.filter((p) => p.usual!.place === place);
        return here.length > 0 && (
          <section key={place}>
            <h2>{placeName(place)}</h2>
            <div class="tiles">
              {here.map((p) => {
                const item = itemOf(s, p.id);
                return (
                  <button type="button" key={p.id} class={'tile' + (item ? (item.done ? ' basket' : ' buy') : '')} aria-pressed={editing ? undefined : !!item}
                    onClick={() => {
                      if (editing) return go('p/' + p.id);
                      navigator.vibrate?.(15);
                      update((st) => toggleTile(st, p.id), item?.done ? t('removed', { x: nameOf(p, s.lang) }) : undefined);
                    }}>
                    {!editing && <span class="mark"><Icon name={!item ? 'check' : item.done ? 'basketFull' : 'basket'} size={18} /></span>}
                    <span class="emoji">{emojiOf(p)}</span>
                    <span class="tile-name">{nameOf(p, s.lang)}</span>
                    <small>{editing ? qtyText(p, p.usual!.qty, s.lang)
                      : !item ? t('here') : item.done ? t('tileBasket') : t('buy', { x: qtyText(p, item.qty, s.lang) })}</small>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
      <button type="button" class="wide new" onClick={() => go('tile')}><Icon name="plus" size={20} />{t('add')}: {t('newTile')}</button>
    </main>
  );
}

export function NewTile() {
  return (
    <main>
      <BackBar title={t('newTileTitle')} />
      <QuickAdd focus onAdd={(all) => {
        update((s) => all.reduce((acc: State, { p, typed }) => {
          const qty = (typed.amount && fitAmount(p, typed.amount).qty) ?? defaultQty(p);
          return setProduct(acc, { ...p, usual: { qty, place: p.usual?.place ?? SECTIONS[p.section].place } });
        }, s), t('tileAdded', { x: namesText(all) }));
        back();
      }} />
    </main>
  );
}
