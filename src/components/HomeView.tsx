import { signal } from '@preact/signals';
import { useState } from 'preact/hooks';
import { placeName, t } from '../i18n';
import { TILE_GROUPS, type TileGroup } from '../lib/catalog';
import { addTile, allAtHome, allMissing, itemOf, nameOf, qtyText, tiles, toggleTile } from '../lib/ops';
import { back, go, state, update } from '../state';
import { Hamster } from './Hamster';
import { namesText, QuickAdd } from './QuickAdd';
import { BackBar, Icon, ProductPicture, Round } from './ui';

const GROUPS = Object.keys(TILE_GROUPS) as TileGroup[];
/** Kept outside, so coming back from a product shows the same tab. */
const group = signal<TileGroup>('food');

export function HomeView() {
  const [editing, setEditing] = useState(false);
  const s = state.value;
  const all = tiles(s, group.value);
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
      <div class="switch" role="group" aria-label={t('home')}>
        {GROUPS.map((g) => {
          const n = tiles(s, g).filter((p) => itemOf(s, p.id) && !itemOf(s, p.id)!.done).length;
          return (
            <button type="button" key={g} aria-pressed={g === group.value} onClick={() => (group.value = g)}>
              {t(g)}{n > 0 && <span class="count" aria-label={t('toBuy', { n })}>{n}</span>}
            </button>
          );
        })}
      </div>
      {!editing && all.length > 0 && (
        <div class="pair">
          <button type="button" class="main-btn" onClick={() => update((st) => allMissing(st, group.value), t('allMissingDone', { x: t(group.value) }))}>{t('allMissing')}</button>
          <button type="button" class="wide" onClick={() => update((st) => allAtHome(st, group.value), t('allHereDone', { x: t(group.value) }))}>{t('allHere')}</button>
        </div>
      )}
      {TILE_GROUPS[group.value].map((place, _, places) => {
        const here = all.filter((p) => p.usual!.place === place);
        return here.length > 0 && (
          <section key={place}>
            {places.length > 1 && <h2>{placeName(place)}</h2>}
            <div class={'tiles ' + group.value}>
              {here.map((p) => {
                const item = itemOf(s, p.id);
                return (
                  <button type="button" key={p.id} class={'tile' + (item ? (item.done ? ' basket' : ' buy') : '')} aria-pressed={editing ? undefined : !!item}
                    onClick={() => {
                      if (editing) return go('p/' + p.id);
                      navigator.vibrate?.(15);
                      update((st) => toggleTile(st, p.id), item?.done ? t('removed', { x: nameOf(p, s.lang) }) : undefined);
                    }}>
                    <ProductPicture p={p} />
                    <span class="tile-name">{nameOf(p, s.lang)}</span>
                    <small>
                      {!editing && <Icon name={!item ? 'check' : item.done ? 'basketFull' : 'basket'} size={14} />}
                      <span>{editing ? qtyText(p, p.usual!.qty, s.lang)
                        : !item ? t('here') : item.done ? t('tileBasket') : t('buy', { x: qtyText(p, item.qty, s.lang) })}</span>
                    </small>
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
        update((s) => all.reduce((acc, x) => addTile(acc, x, group.value), s), t('tileAdded', { x: namesText(all) }));
        // butter typed in the other tab: show where it went
        const last = all.at(-1)!.p.id;
        group.value = GROUPS.find((g) => tiles(state.value, g).some((p) => p.id === last)) ?? group.value;
        back();
      }} />
    </main>
  );
}
