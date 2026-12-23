# Shopka: design

A cute shopping list for an Android phone. It knows what is usually at home, what things cost, and works offline in the shop.

The name is shop + -ka, like *gudnajtka* and *randomka*. It sounds like *szopka*: a nativity scene, and also "making a scene".

## Mascot

**Chomik**, a hamster. In Polish *chomikować* means to hoard. His cheeks are the progress bar: they fill up as things go into the basket.

| Mood | When |
|---|---|
| hungry, flat cheeks | nothing in the basket yet |
| chewing, cheeks growing | part of the list is ticked |
| stuffed and happy | everything is ticked |
| asleep | the list is empty and everything is at home |
| starry eyes | a promotion is the lowest price saved, with prices from at least two days |

No ladybirds, logos or brand colours: those belong to Biedronka. The shop is only mentioned by name.

## Decisions

| Topic | Decision | Why |
|---|---|---|
| Form | PWA on GitHub Pages, public repo, no server | Same as the other three apps |
| Stack | Vite, Preact, TypeScript, signals, `vite-plugin-pwa`, Nunito | Same as randomka: this app is all taps and state, so a static-page tool like Astro fits less |
| Data | `localStorage` on the phone, with a backup file | The repo is public, and nobody needs to see what we buy |
| Two phones | No syncing. The list can be sent as plain text (SMS) and pasted back in | Simple, private, and readable without the app |
| Prices | Typed by us, remembered by the app | There is no official Biedronka price feed we know of. Scraping would be fragile and needs a server |
| Languages | Polish by default, English in the settings | As in randomka |
| Theme | Follows the phone, can be switched | As in przepisnik |

## Screens

Three tabs: **Lista**, **W domu**, **Ceny**. The settings are behind a button in the header.

### 1. Lista (the shopping list)

- **Quick add** at the top. `mleko 2`, `2 mleka` or `ser 300 g` is split into name and amount, and `mleko, chleb` is two things. Suggestions come from the catalog and from what we bought before; Polish accents are ignored.
- **Other endings are understood** ("mleka", "bułek"): the known product is used. **Typos are asked about**: "mlecko" gives "Chodziło o Mleko?", and nothing is replaced without a yes. A product really called "7 days" keeps its number. The rules are in `lib/match.ts`; words that change inside ("cukru") are not understood.
- Items are **grouped by shop section, in the order you walk through the shop**. The order can be changed once in the settings.
- **The header is one line** once something is on the list: a small Chomik, how many things are left, two buttons.
- **− and + change the amount** on the row, in steps of one piece or 100 g. They never remove a thing: that is on its page.
- One tap ticks an item. It moves to "W koszyku" at the bottom; another tap brings it back.
- A tap on the name opens the product: amount, note ("ten zielony"), prices, section.
- **Total at the bottom**, with what the promotions save (in shop mode: what is already in the basket). Things without a price are counted openly: "+ 3 bez ceny", and the total then says "co najmniej".
- **"W sklepie"** mode: larger rows with bold amounts and dark notes, screen stays on, no editing buttons to hit by accident. The top bar stays in view; its "+" adds a thing without leaving.
- In shop mode **the price is a button** (a dashed "zł" when there is none). It opens a field for the normal price under the row; no row moves while a price is being typed.
- In shop mode **a ticked row keeps its place until nothing was tapped for 2.5 seconds**, so rows do not move under the finger, and each tick can be undone from the message at the bottom.
- **"Koniec zakupów"**: ticked items leave the list, usual items go back to "at home", the trip is saved. Anything not bought stays on the list. The button waits until something is ticked.
- **"Dopisz ceny"** opens after "Koniec zakupów" when something bought has no price: one number field for each, all of it optional. Prices are saved while typing and also counted into the trip just saved. "Cofnij" goes back to the list.
- **List as text** (the speech bubble in the header). "Wyślij" shows what is still to buy as plain text, to share or copy. "Wklej" reads a list from any text: one thing per line or separated by commas, with `x6`, `500 g` or `(a note)`. It shows what it found before adding, with a "Chodziło o Mleko?" button next to a likely typo. A pasted amount replaces the one on the list, so pasting twice changes nothing.
- **Closed shops**: a line at the top when shops are closed tomorrow or today, with the last closed day when there are several. It is worked out in `lib/days.ts` from the holidays and art. 7 of the act on Sunday trading (Dz.U. 2025 poz. 301): open on the last Sunday of January, April, June and August, the Sunday before Easter, and the three before Christmas Eve. On Holy Saturday it adds "tylko do 14:00". If the law changes, change it there.
- **"Kończy się?"**: things bought on at least three days, when the usual (median) gap between them has passed. One tap adds one. After three such gaps the hint goes away.
- **From Przepisnik**: its "Wyślij do Shopki" button leaves a list in `localStorage` under `shopka.inbox`, as plain text with one thing per line, and opens `#/inbox`. Until it is added or skipped, a line on "Lista" says that it waits. Each row can be left out. Unlike a pasted list, it never makes an amount smaller and keeps our note.
- **Backup reminder** at the end of the list, 30 days after the last backup file (or the first trip). "Później" hides it for 7 days.
- With nothing on the list and no trip yet, the screen says to start with "W domu".
- Everything that removes or adds many things can be undone from the message at the bottom.

### 2. W domu (the usual things)

Butter, milk, water, cheese... each is a tile:

| Tile | Meaning |
|---|---|
| green, "jest" | We have it |
| yellow, "kupić" | It is on the shopping list |
| white, "w koszyku" | Ticked in the shop, not brought home yet |

- Each tile also has an icon (tick, basket, full basket), so it does not depend on colour.
- **One tap switches the tile, and the list follows at once.** There is no second "add" step.
- **"Dorzuć wszystko"** puts all usual things on the list in one tap. Then tap away what is still at home. "Wszystko jest" does the opposite. Both can be undone.
- Each tile has its usual amount (milk × 6, butter × 2), so the list gets the right number.
- Tiles are grouped by place: fridge, cupboard, freezer, bathroom and cleaning.
- A new phone starts with 35 tiles (`STARTER_TILES`). When the list grows, phones already in use get only the added tiles, once; a tile removed by hand stays removed.
- After "Koniec zakupów" the bought tiles turn green by themselves.
- A tile is added with the button at the bottom, or by turning on "Kupujemy stale" on any product. "Zmień" opens a tile to change its amount or place.

### 3. Ceny (products and prices)

- Every product has a **normal price** and an optional **promotion**, with an end date. After that date the normal price is used again. On its last two days the list, the shop mode and "Ceny" say "promocja do dziś" or "promocja do jutra".
- Promotion kinds, because Polish shops rarely just lower the price:

| Kind | Example | What is counted |
|---|---|---|
| lower price | 4,99 instead of 7,49 | the new price |
| lower price from N pieces | 3,33 each when buying 3 | the lower price, only from N pieces |
| N + M free | 1 + 1 gratis | full price for the paid ones |
| second one cheaper | drugi −50% | every second piece is reduced |

- A **"z kartą"** mark for prices that need the Moja Biedronka card.
- If the amount is too small for the promotion, the list says so: "weź jeszcze 1, będzie taniej".
- **Price per kg or litre** when the package size is known.
- **Price history**: each saved price is kept with its date, with a small chart and the lowest price. This answers "is this really a bargain?".
- Things sold by weight have a price per kg, and the total is an estimate.
- The product page shows the list, prices and "W domu". Name, section, way of selling, pack size and "Zapomnij" are folded under "Więcej ustawień".
- **"Zakupy i wydatki"**: spending by month and every saved trip with what was bought. With prices missing, a month says "co najmniej". A trip can be removed (with undo). The last 300 trips are kept.

## Planned

Everything planned in December 2026 is built (1.2 to 1.5). It was checked in a browser at 320 and 375 px, not on a phone: take it on one real shopping trip before planning more. To check there: whether the phone's own text size changes the app too, or only "Tekst" in the settings.

**Later, if we miss them**: barcode scanning, separate lists or prices for other shops (Lidl, Rossmann).

**Left out on purpose**: accounts, ads, notifications, automatic Biedronka prices, reading receipts.

## Data on the phone

One key, `shopka.v1`. Storage is shared with the other apps on the same address, so every key and cache name starts with `shopka`.

The model is in [src/types.ts](src/types.ts). Money is whole grosze; amounts are pieces, or grams for things sold by weight. A product from the starter catalog is copied into the saved data when it is first used. A product is on the list at most once.

A tile in "W domu" keeps no state of its own: it is yellow when its product is on the list. The two screens can therefore never disagree.

Loading a backup replaces what is in the app (with undo).

## Look

- Pale mint background, white cards, Nunito, large round buttons. Randomka is red, Przepisnik pink, Gudnajtka dark, so Shopka is green.
- Yellow means only two things: "to buy" and "on promotion".
- Every tap target is at least 44 px, usable with one thumb while pushing a trolley.
- Text sizes are in rem, the layout in px. "Tekst: większy" in the settings makes all text 20% larger; before 1.4 the text could not follow any setting.
- Animations stop when the phone asks for reduced motion.
