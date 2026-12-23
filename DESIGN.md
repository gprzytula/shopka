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

- **Quick add** at the top. `mleko 2` or `ser 300 g` is split into name and amount. Suggestions come from the catalog and from what we bought before; Polish accents are ignored.
- Items are **grouped by shop section, in the order you walk through the shop**. The order can be changed once in the settings.
- One tap ticks an item. It moves to "W koszyku" at the bottom; another tap brings it back.
- A tap on the name opens the product: amount, note ("ten zielony"), prices, section.
- **Total at the bottom**, with what the promotions save (in shop mode: what is already in the basket). Things without a price are counted openly: "+ 3 bez ceny".
- **"W sklepie"** mode: larger rows, screen stays on, no editing buttons to hit by accident.
- **"Koniec zakupów"**: ticked items leave the list, usual items go back to "at home", the trip is saved. Anything not bought stays on the list. The button waits until something is ticked.
- **List as text** (the speech bubble in the header). "Wyślij" shows what is still to buy as plain text, to share or copy. "Wklej" reads a list from any text: one thing per line or separated by commas, with `x6`, `500 g` or `(a note)`. It shows what it found before adding. A pasted amount replaces the one on the list, so pasting twice changes nothing.
- Everything that removes or adds many things can be undone from the message at the bottom.

### 2. W domu (the usual things)

Butter, milk, water, cheese... each is a tile:

| Tile | Meaning |
|---|---|
| green, "jest" | We have it |
| yellow, "kupić" | It is on the shopping list |
| white, "w koszyku" | Ticked in the shop, not brought home yet |

- **One tap switches the tile, and the list follows at once.** There is no second "add" step.
- **"Dorzuć wszystko"** puts all usual things on the list in one tap. Then tap away what is still at home. "Wszystko jest" does the opposite. Both can be undone.
- Each tile has its usual amount (milk × 6, butter × 2), so the list gets the right number.
- Tiles are grouped by place: fridge, cupboard, freezer, bathroom and cleaning.
- A new phone starts with 35 tiles (`STARTER_TILES`). When the list grows, phones already in use get only the added tiles, once; a tile removed by hand stays removed.
- After "Koniec zakupów" the bought tiles turn green by themselves.
- A tile is added with the button at the bottom, or by turning on "Kupujemy stale" on any product. "Zmień" opens a tile to change its amount or place.

### 3. Ceny (products and prices)

- Every product has a **normal price** and an optional **promotion**, with an end date. After that date the normal price is used again.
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

## Planned

1. **From Przepisnik**: a "Send to Shopka" button on its shopping list. Both apps live on `gprzytula.github.io`, so they can share storage on the same phone, with no server
2. **Closed-Sunday warning**: "Jutro niehandlowa, kup dziś", worked out from the rule and the public holidays
3. Trip history and monthly spending (trips are already saved)
4. "Usually runs out": a quiet hint when milk is normally bought every 5 days and it has been 6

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
- Animations stop when the phone asks for reduced motion.
