import { money, monthName, shortDate, t } from '../i18n';
import { amountText, getProduct, nameOf } from '../lib/ops';
import { guessPicture } from '../lib/icons';
import { months, removeTrip, unpricedIn } from '../lib/trips';
import { state, update } from '../state';
import type { Trip } from '../types';
import { BackBar, Icon, Picture, ProductPicture } from './ui';

const spent = (total: number, unpriced: number) =>
  !total ? t('noPrices') : unpriced ? `${t('atLeast')} ${money(total)}` : money(total);

function OneTrip({ trip }: { trip: Trip }) {
  const s = state.value;
  const unpriced = unpricedIn(trip);
  return (
    <li>
      <details>
        <summary class="row plain">
          <span class="name">{shortDate(trip.date)}<small>{t('things', { n: trip.items.length })}{unpriced > 0 && trip.total > 0 && ` ${t('unpriced', { n: unpriced })}`}</small></span>
          <span class="price">{trip.total ? money(trip.total) : t('noPrices')}{trip.saved > 0 && <small>{t('saving', { x: money(trip.saved) })}</small>}</span>
          <Icon name="down" size={20} />
        </summary>
        <ul class="bought">
          {trip.items.map((i) => {
            const p = getProduct(s, i.productId);
            // one of ours that was forgotten: only its id is left
            const name = p ? nameOf(p, s.lang) : i.productId.replace(/^x-/, '').replace(/-/g, ' ');
            return (
              <li key={i.productId} class="row plain">{p ? <ProductPicture p={p} /> : <Picture icon={guessPicture(name, s.lang) ?? '🛍️'} />}
                <span class="name">{name}{p && amountText(p, i.qty, s.lang) && <small>{amountText(p, i.qty, s.lang)}</small>}</span>
                <span class="price">{i.paid === undefined ? <small>{t('noPrice')}</small> : money(i.paid)}</span></li>
            );
          })}
          <li><button type="button" class="field link" onClick={() => update((st) => removeTrip(st, trip), t('tripRemoved'))}>{t('removeTrip')}</button></li>
        </ul>
      </details>
    </li>
  );
}

export function TripsPage() {
  const all = months(state.value.trips);
  return (
    <main>
      <BackBar title={t('trips')} />
      {!all.length && <p class="info">{t('tripsEmpty')}</p>}
      {all.map((m) => (
        <section key={m.month}>
          <div class="month"><h2>{monthName(m.month)}</h2><b>{spent(m.total, m.unpriced)}</b></div>
          {m.saved > 0 && <p class="info right">{t('saving', { x: money(m.saved) })}</p>}
          <ul class="card">{m.trips.map((trip, i) => <OneTrip key={`${trip.date} ${m.trips.length - i}`} trip={trip} />)}</ul>
        </section>
      ))}
    </main>
  );
}
