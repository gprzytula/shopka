import { signal } from '@preact/signals';
import { useEffect, useRef, useState } from 'preact/hooks';
import { placeName, t } from '../i18n';
import { TILE_GROUPS, type TileGroup } from '../lib/catalog';
import { addTile, allAtHome, allMissing, findTiles, itemOf, nameOf, qtyText, tiles, toggleTile } from '../lib/ops';
import { back, go, state, update } from '../state';
import type { Product } from '../types';
import { Hamster } from './Hamster';
import { namesText, QuickAdd } from './QuickAdd';
import { BackBar, Icon, ProductPicture, Round } from './ui';

const GROUPS = Object.keys(TILE_GROUPS) as TileGroup[];
/** Kept outside, so coming back from a product shows the same tab. */
const group = signal<TileGroup>('food');
/** What is looked for. Kept until "W domu" opens again, so coming back from a product or a new tile shows the same tiles. */
const query = signal('');

function Tile({ p, editing }: { p: Product; editing?: boolean }) {
  const s = state.value;
  const item = itemOf(s, p.id);
  return (
    <button type="button" class={'tile' + (item ? (item.done ? ' basket' : ' buy') : '')} aria-pressed={editing ? undefined : !!item}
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
}

const AddTile = () => <button type="button" class="wide new" onClick={() => go('tile')}><Icon name="plus" size={20} />{t('add')}: {t('newTile')}</button>;

export function HomeView() {
  const [editing, setEditing] = useState(false);
  useEffect(() => { query.value = ''; }, []);
  const s = state.value;
  const all = tiles(s, group.value);
  const missing = all.filter((p) => itemOf(s, p.id)).length;
  return (
    <main>
      <header class="top"><b class="brand">shopka</b>
        <button type="button" class="chip" aria-pressed={editing} onClick={() => setEditing(!editing)}>{t(editing ? 'doneEditing' : 'editTiles')}</button>
        <Round icon="search" label={t('findTile')} onClick={() => go(editing ? 'find/edit' : 'find')} />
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
              {here.map((p) => <Tile key={p.id} p={p} editing={editing} />)}
            </div>
          </section>
        );
      })}
      <AddTile />
    </main>
  );
}

/** Looks for a tile in all tabs. A tap does the same as in "W domu". */
export function FindTile({ editing }: { editing?: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { if (!query.value) input.current?.focus(); }, []);
  const change = (text: string) => { query.value = text; scrollTo(0, 0); };
  const usable = query.value.trim() !== '';
  const found = findTiles(state.value, query.value);
  return (
    <main>
      <header class="top stay">
        <Round icon="back" label={t('back')} onClick={back} />
        <div class="add">
          <input ref={input} type="text" value={query.value} placeholder={t('findTile')} aria-label={t('findTile')} autocomplete="off" enterkeyhint="search"
            maxLength={60} onInput={(e) => change(e.currentTarget.value)} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }} />
          {query.value && <button type="button" class="clear" aria-label={t('clear')} onClick={() => { change(''); input.current?.focus(); }}><Icon name="x" /></button>}
        </div>
      </header>
      <p class="info" role="status">{!usable ? t(editing ? 'editTilesText' : 'findTileText') : found.length ? t('found', { n: found.length }) : t('noTile')}</p>
      <div class="tiles mixed">{found.map((p) => <Tile key={p.id} p={p} editing={editing} />)}</div>
      {usable && <AddTile />}
    </main>
  );
}

export function NewTile() {
  return (
    <main>
      <BackBar title={t('newTileTitle')} />
      <QuickAdd focus start={query.value.trim()} onAdd={(all) => {
        update((s) => all.reduce((acc, x) => addTile(acc, x, group.value), s), t('tileAdded', { x: namesText(all) }));
        // butter typed in the other tab: show where it went
        const last = all.at(-1)!.p.id;
        group.value = GROUPS.find((g) => tiles(state.value, g).some((p) => p.id === last)) ?? group.value;
        back();
      }} />
    </main>
  );
}
