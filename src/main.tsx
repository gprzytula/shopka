import { effect } from '@preact/signals';
import { render } from 'preact';
import { registerSW } from 'virtual:pwa-register';
import './styles.css';
import { App } from './App';
import { state } from './state';

const dark = matchMedia('(prefers-color-scheme: dark)');
function paint() {
  const { theme, lang, text } = state.value;
  const isDark = theme === 'dark' || (theme === 'auto' && dark.matches);
  document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
  document.documentElement.dataset.text = text;
  document.documentElement.lang = lang;
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', isDark ? '#14201A' : '#EFF8F2');
}
effect(paint);
dark.addEventListener('change', paint);

registerSW({ immediate: true });
navigator.storage?.persist?.().catch(() => {});
render(<App />, document.getElementById('app')!);
