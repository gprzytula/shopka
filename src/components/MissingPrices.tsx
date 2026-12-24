import { useEffect, useState } from 'preact/hooks';
import { t } from '../i18n';
import { amountText, getProduct, nameOf, priceBought, unpricedBought } from '../lib/ops';
import { back, state, today, update } from '../state';
import { BackBar, PriceField, ProductPicture } from './ui';

/** Enter goes to the next price; after the last one the keyboard closes. */
function next(input: HTMLInputElement) {
  const other = input.closest('li')?.nextElementSibling?.querySelector('input');
  if (other) other.focus();
  else input.blur();
}

/** After shopping: the bought things without a price. The rows stay while their prices are typed. */
export function MissingPrices() {
  const [items] = useState(() => unpricedBought(state.value));
  const s = state.value;
  const bought = s.trips.at(-1)?.items ?? [];
  // "Undo" took the trip back, so there is nothing to price here
  const undone = items.some((i) => !bought.some((b) => b.productId === i.productId));
  useEffect(() => { if (undone) back(); }, [undone]);
  return (
    <main>
      <BackBar title={t(items.length ? 'addPrices' : 'allPriced')} />
      {items.length > 0 && (
        <>
          <p class="info">{t('addPricesText')}</p>
          <ul class="card missing">
            {items.map((i) => {
              const p = getProduct(s, i.productId);
              if (!p) return null;
              const label = <><ProductPicture p={p} />{[nameOf(p, s.lang), amountText(p, i.qty, s.lang)].filter(Boolean).join(' ')}</>;
              return (
                <li key={p.id} class="row">
                  <PriceField p={p} label={label} suffix={p.sold === 'weight' ? 'zł/kg' : t('zlEach')} onEnter={next}
                    onPrice={(price) => update((st) => priceBought(st, p.id, price, today.value))} />
                </li>
              );
            })}
          </ul>
        </>
      )}
      <button type="button" class="main-btn done-btn" onClick={back}>{t('doneEditing')}</button>
    </main>
  );
}
