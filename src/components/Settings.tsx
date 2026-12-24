import { sectionName, shortDate, t } from '../i18n';
import { readBackup } from '../lib/store';
import { go, say, state, today, update } from '../state';
import { BackBar, Choice, Round } from './ui';

export function saveFile() {
  update((s) => ({ ...s, backup: today.value }));
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(state.value)], { type: 'application/json' }));
  a.download = `shopka-${today.value}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
}

async function loadFile(input: HTMLInputElement) {
  const file = input.files?.[0];
  if (!file) return;
  const next = readBackup(await file.text());
  input.value = '';
  if (next) update(() => next, t('loaded'));
  else say(t('badFile'));
}

export function Settings() {
  const s = state.value;
  const move = (i: number, by: -1 | 1) =>
    update((st) => {
      const sections = [...st.sections];
      [sections[i], sections[i + by]] = [sections[i + by], sections[i]];
      return { ...st, sections };
    });
  return (
    <main>
      <BackBar title={t('settings')} />
      <button type="button" class="wide" onClick={() => go('trips')}>{t('trips')}</button>
      <h2>{t('language')}</h2>
      <Choice label={t('language')} value={s.lang} options={[['pl', 'polski'], ['en', 'English']]} onPick={(lang) => update((st) => ({ ...st, lang }))} />
      <h2>{t('theme')}</h2>
      <Choice label={t('theme')} value={s.theme} options={[['auto', t('tAuto')], ['light', t('tLight')], ['dark', t('tDark')]]} onPick={(theme) => update((st) => ({ ...st, theme }))} />
      <h2>{t('textSize')}</h2>
      <Choice label={t('textSize')} value={s.text} options={[['normal', t('textNormal')], ['large', t('textLarge')]]} onPick={(text) => update((st) => ({ ...st, text }))} />
      <h2>{t('order')}</h2>
      <p class="info">{t('orderHint')}</p>
      <ol class="card order">
        {s.sections.map((id, i) => (
          <li class="row plain" key={id}><span class="name">{sectionName(id)}</span>
            <Round icon="up" label={t('up', { x: sectionName(id) })} disabled={i === 0} onClick={() => move(i, -1)} />
            <Round icon="down" label={t('down', { x: sectionName(id) })} disabled={i === s.sections.length - 1} onClick={() => move(i, 1)} />
          </li>
        ))}
      </ol>
      <h2>{t('backup')}</h2>
      <p class="info">{t('backupHint')} {t('loadNote')} {s.backup ? t('backupLast', { x: shortDate(s.backup) }) : t('backupNever')}</p>
      <div class="pair">
        <button type="button" class="wide" onClick={saveFile}>{t('saveFile')}</button>
        <label class="wide file">{t('loadFile')}<input type="file" accept="application/json,.json" onChange={(e) => loadFile(e.currentTarget)} /></label>
      </div>
    </main>
  );
}
