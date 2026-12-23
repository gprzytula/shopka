import { state } from './state';
import type { PlaceId, SectionId } from './types';

/** Every text of the app: [Polish, English]. */
const T = {
  list: ['Lista', 'List'],
  home: ['W domu', 'At home'],
  prices: ['Ceny', 'Prices'],
  settings: ['Ustawienia', 'Settings'],
  back: ['Wróć', 'Back'],
  close: ['Zamknij', 'Close'],
  undo: ['Cofnij', 'Undo'],
  add: ['Dodaj', 'Add'],
  addHint: ['Dodaj, np. mleko 2', 'Add, e.g. milk 2'],
  addNew: ['Dodaj „{x}”', 'Add “{x}”'],
  added: ['Na liście: {x}', 'On the list: {x}'],
  removed: ['Usunięto: {x}', 'Removed: {x}'],

  emptyTitle: ['Nic nie brakuje', 'Nothing is missing'],
  emptyText: ['Chomik śpi. Dopisz coś albo sprawdź, co jest w domu.', 'The hamster is asleep. Add something, or check what is at home.'],
  checkHome: ['Sprawdź, co jest w domu', 'Check what is at home'],
  hungryTitle: ['Do kupienia: {n}', 'To buy: {n}'],
  hungryText: ['Chomik głodny, koszyk pusty', 'Hungry hamster, empty basket'],
  chewTitle: ['Mniam, {n}\u00a0z\u00a0{m} w koszyku', 'Yum, {n} of {m} in the basket'],
  chewText: ['Policzki już się pełnią', 'The cheeks are filling up'],
  fullTitle: ['Wszystko kupione!', 'Got everything!'],
  fullText: ['Policzki pełne, idziemy do domu', 'Cheeks full, time to go home'],
  basket: ['W koszyku', 'In the basket'],
  saving: ['oszczędzasz {x}', 'you save {x}'],
  inBasket: ['w koszyku {x}', 'in the basket {x}'],
  unpriced: ['+ {n} bez ceny', '+ {n} without a price'],
  noPrices: ['Brak cen', 'No prices yet'],
  shop: ['W sklepie', 'In the shop'],
  shopLeft: ['Zostało: {n}', 'Left: {n}'],
  finish: ['Koniec zakupów', 'Done shopping'],
  finished: ['Zakupy zapisane. Smacznego!', 'Shopping saved. Enjoy!'],
  shopEmpty: ['Lista jest pusta', 'The list is empty'],
  moreForPromo: ['weź jeszcze {n}, będzie taniej', 'take {n} more to pay less'],
  moreForFree: ['weź jeszcze {n} gratis', 'take {n} more for free'],

  textTitle: ['Lista jako tekst', 'List as text'],
  textOut: ['Wyślij', 'Send'],
  textIn: ['Wklej', 'Paste'],
  textOutHint: ['Zwykły tekst, dobry do SMS-a. To, co już w koszyku, jest pominięte.', 'Plain text, good for an SMS. What is already in the basket is left out.'],
  textEmpty: ['Nie ma nic do kupienia, więc nie ma czego wysłać.', 'There is nothing to buy, so there is nothing to send.'],
  send: ['Wyślij…', 'Send…'],
  copy: ['Kopiuj', 'Copy'],
  copied: ['Skopiowano', 'Copied'],
  copyFailed: ['Nie udało się skopiować. Zaznacz tekst i skopiuj go ręcznie.', 'Copying failed. Select the text and copy it by hand.'],
  textInHint: ['Wklej listę z SMS-a: każda rzecz w nowej linii albo po przecinku.', 'Paste a list from an SMS: one thing per line, or separated by commas.'],
  textInExample: ['Mleko x6\nMasło 2\nPomidory 500 g', 'Milk x6\nButter 2\nTomatoes 500 g'],
  found: ['Znalezione: {n}', 'Found: {n}'],
  addToList: ['Dodaj do listy', 'Add to the list'],
  imported: ['Dodano z tekstu: {n}', 'Added from the text: {n}'],
  listTitle: ['Lista zakupów', 'Shopping list'],

  homeTitle: ['Czego brakuje?', 'What is missing?'],
  homeText: ['Dotknij, a trafi na listę', 'Tap it to put it on the list'],
  homeFull: ['Wszystko jest!', 'Everything is here!'],
  allMissing: ['Dorzuć wszystko', 'Add everything'],
  allHere: ['Wszystko jest', 'All at home'],
  allMissingDone: ['Wszystkie stałe rzeczy są na liście', 'All usual things are on the list'],
  allHereDone: ['Wszystko jest w domu', 'Everything is at home'],
  here: ['jest', 'here'],
  buy: ['kupić {x}', 'buy {x}'],
  tileBasket: ['w koszyku', 'in the basket'],
  newTile: ['stały produkt', 'usual thing'],
  editTiles: ['Zmień', 'Edit'],
  doneEditing: ['Gotowe', 'Done'],
  editTilesText: ['Dotknij, żeby zmienić ilość lub miejsce', 'Tap to change the amount or place'],
  newTileTitle: ['Co kupujemy stale?', 'What do we always buy?'],
  tileAdded: ['W domu: {x}', 'At home: {x}'],

  searchPrices: ['Szukaj produktu', 'Find a product'],
  pricesTitle: ['Ile to kosztuje?', 'What does it cost?'],
  pricesText: ['Wpisz cenę, a chomik ją zapamięta', 'Type a price and the hamster remembers it'],
  onPromo: ['Promocje', 'Promotions'],
  products: ['Produkty', 'Products'],
  noPrice: ['bez ceny', 'no price'],
  until: ['do {x}', 'until {x}'],

  onList: ['Na liście', 'On the list'],
  putOnList: ['Dodaj do listy', 'Add to the list'],
  takeOff: ['Usuń z listy', 'Take off the list'],
  less: ['Mniej', 'Less'],
  more: ['Więcej', 'More'],
  note: ['Notatka', 'Note'],
  noteHint: ['np. ten zielony', 'e.g. the green one'],
  normal: ['Normalnie', 'Normal price'],
  promo: ['Promocja', 'Promotion'],
  perKgShort: ['za kg', 'per kg'],
  perPieceShort: ['za sztukę', 'each'],
  badPrice: ['Wpisz cenę, np. 4,99', 'Type a price, e.g. 4.99'],
  promoKind: ['Rodzaj promocji', 'Kind of promotion'],
  kNone: ['brak', 'none'],
  kPrice: ['niższa cena', 'lower price'],
  kFree: ['gratis', 'free ones'],
  kSecond: ['drugi taniej', 'second one cheaper'],
  promoPrice: ['Cena w promocji', 'Promotion price'],
  promoMin: ['Od ilu sztuk', 'From how many'],
  promoBuy: ['Kupujesz', 'You buy'],
  promoFree: ['Gratis', 'Free'],
  promoPercent: ['Drugi taniej o', 'Second one off by'],
  needsNormal: ['Wpisz też cenę normalną, inaczej nie da się tego policzyć.', 'Type the normal price too, or this cannot be counted.'],
  promoOver: ['Ta promocja już się skończyła.', 'This promotion is over.'],
  untilLabel: ['Ważna do', 'Valid until'],
  card: ['Z kartą Moja Biedronka', 'With the Moja Biedronka card'],
  cardShort: ['karta', 'card'],
  usual: ['Kupujemy stale', 'We always buy it'],
  usualHint: ['ma kafelek w „W domu”', 'has a tile in “At home”'],
  usualQty: ['Zwykle', 'Usually'],
  place: ['Miejsce', 'Place'],
  details: ['Produkt', 'Product'],
  name: ['Nazwa', 'Name'],
  section: ['Dział w sklepie', 'Shop section'],
  sold: ['Sprzedawany', 'Sold'],
  soldPcs: ['na sztuki', 'by the piece'],
  soldWeight: ['na wagę', 'by weight'],
  soldNote: ['Zmiana czyści zapisane ceny.', 'Changing this clears the saved prices.'],
  soldChanged: ['Zmieniono, ceny wyczyszczone', 'Changed, prices cleared'],
  pack: ['Wielkość opakowania', 'Pack size'],
  history: ['Historia ceny', 'Price history'],
  best: ['Najniższa cena, jaką mamy zapisaną. Brać!', 'The lowest price we have saved. Grab it!'],
  bestWas: ['Najniższa zapisana: {x} ({d})', 'Lowest saved: {x} ({d})'],
  forget: ['Zapomnij ten produkt', 'Forget this product'],
  gone: ['Nie ma takiego produktu', 'There is no such product'],

  language: ['Język', 'Language'],
  theme: ['Wygląd', 'Look'],
  tAuto: ['jak telefon', 'like the phone'],
  tLight: ['jasny', 'light'],
  tDark: ['ciemny', 'dark'],
  order: ['Kolejność działów', 'Order of sections'],
  orderHint: ['Ustaw tak, jak chodzisz po sklepie.', 'Set it the way you walk through the shop.'],
  up: ['{x}: wyżej', '{x}: up'],
  down: ['{x}: niżej', '{x}: down'],
  backup: ['Kopia zapasowa', 'Backup'],
  backupHint: ['Wszystko jest tylko na tym telefonie. Plik pozwala przenieść to na inny.', 'Everything is only on this phone. The file lets you move it to another one.'],
  saveFile: ['Zapisz do pliku', 'Save to a file'],
  loadFile: ['Wczytaj z pliku', 'Load from a file'],
  loadNote: ['Wczytanie zastępuje to, co jest w aplikacji.', 'Loading replaces what is in the app.'],
  loaded: ['Wczytano kopię', 'Backup loaded'],
  badFile: ['To nie jest kopia z Shopki', 'This is not a Shopka backup'],
  saveFailed: ['Telefon nie zapisał zmian. Zrób kopię do pliku.', 'The phone did not save the changes. Save a backup file.'],
} satisfies Record<string, [string, string]>;

export type Key = keyof typeof T;

export function t(key: Key, vars: Record<string, string | number> = {}): string {
  return T[key][state.value.lang === 'en' ? 1 : 0].replace(/\{(\w)\}/g, (_, k) => String(vars[k] ?? ''));
}

const SECTION: Record<SectionId, [string, string]> = {
  produce: ['Warzywa i owoce', 'Fruit and vegetables'],
  bakery: ['Pieczywo', 'Bakery'],
  dairy: ['Nabiał', 'Dairy'],
  meat: ['Mięso i ryby', 'Meat and fish'],
  frozen: ['Mrożonki', 'Frozen'],
  dry: ['Produkty suche', 'Dry goods'],
  sauces: ['Sosy i przetwory', 'Sauces and jars'],
  sweets: ['Słodycze i przekąski', 'Sweets and snacks'],
  drinks: ['Napoje', 'Drinks'],
  household: ['Dom i sprzątanie', 'Household'],
  hygiene: ['Higiena', 'Hygiene'],
  other: ['Inne', 'Other'],
};
const PLACE: Record<PlaceId, [string, string]> = {
  fridge: ['Lodówka', 'Fridge'],
  cupboard: ['Szafka', 'Cupboard'],
  freezer: ['Zamrażarka', 'Freezer'],
  clean: ['Łazienka i sprzątanie', 'Bathroom and cleaning'],
};
const pick = (x: [string, string]) => x[state.value.lang === 'en' ? 1 : 0];
export const sectionName = (id: SectionId) => pick(SECTION[id]);
export const placeName = (id: PlaceId) => pick(PLACE[id]);

/** 499 → "4,99 zł" */
export function money(grosze: number): string {
  const s = (grosze / 100).toFixed(2);
  return `${state.value.lang === 'en' ? s : s.replace('.', ',')}\u00a0zł`;
}

export function shortDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return new Intl.DateTimeFormat(state.value.lang === 'en' ? 'en-GB' : 'pl-PL', { day: 'numeric', month: 'short' }).format(new Date(y, m - 1, d));
}
