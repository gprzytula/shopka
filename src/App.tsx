import { useEffect } from 'preact/hooks';
import { HomeView, NewTile } from './components/HomeView';
import { ListView, ShopView } from './components/ListView';
import { MissingPrices } from './components/MissingPrices';
import { PricesView } from './components/PricesView';
import { ProductPage } from './components/ProductPage';
import { Settings } from './components/Settings';
import { InboxPage, TextPage } from './components/TextPage';
import { TripsPage } from './components/TripsPage';
import { Drawing } from './components/ui';
import { t } from './i18n';
import { route, saveFailed, tab, toast, undo } from './state';

const TABS = ['list', 'home', 'prices'] as const;

function View({ at }: { at: string }) {
  if (at.startsWith('p/')) return <ProductPage key={at} id={at.slice(2)} />;
  switch (at) {
    case 'home': return <HomeView />;
    case 'prices': return <PricesView />;
    case 'shop': return <ShopView />;
    case 'settings': return <Settings />;
    case 'text': return <TextPage />;
    case 'inbox': return <InboxPage />;
    case 'trips': return <TripsPage />;
    case 'missing': return <MissingPrices />;
    case 'tile': return <NewTile />;
    default: return <ListView />;
  }
}

export function App() {
  const at = route.value;
  const isTab = !/^(p\/|shop$|settings$|text$|tile$|missing$|inbox$|trips$)/.test(at);
  const current = TABS.find((x) => x === at) ?? 'list';
  // Pages start at the top; a tab keeps its place when we come back to it.
  useEffect(() => { if (!isTab) scrollTo(0, 0); }, [at]);
  return (
    <div class={'app' + (isTab ? '' : ' page')}>
      <View at={at} />
      <div class="toasts" role="status">
        {saveFailed.value && <div class="toast">{t('saveFailed')}</div>}
        {toast.value && (
          <div class="toast"><span>{toast.value.text}</span>{toast.value.undo && <button type="button" onClick={undo}>{t('undo')}</button>}</div>
        )}
      </div>
      {isTab && (
        <nav class="tabs">
          {TABS.map((x) => (
            <button type="button" key={x} aria-current={x === current ? 'page' : undefined} onClick={() => tab(x)}><Drawing name={'ui-' + x} size={30} />{t(x)}</button>
          ))}
        </nav>
      )}
    </div>
  );
}
