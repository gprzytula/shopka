# Shopka: design

How the app behaves, and why. The [README](README.md) lists the features; this file has the rules behind them.

## Decisions

| Topic | Decision | Why |
|---|---|---|
| Form | PWA on GitHub Pages, public repo, no server | Free, works offline, same as our other apps |
| Stack | Vite, Preact, signals, TypeScript, `vite-plugin-pwa`, Nunito | The app is all taps and state |
| Data | `localStorage` on the phone, with a backup file | Nobody else needs to see what we buy |
| Two phones | No syncing. The list goes as plain text | Simple, private, readable without the app |
| Prices | None | We had them, typed by hand, with promotions and spending, and hardly looked at them. Without them every screen is calmer |
| Languages | Polish by default, English in the settings | |
| Theme | Follows the phone, can be switched | |

**Left out on purpose**: prices, promotions and spending, accounts, ads, notifications, reading receipts.

**Ideas for later, if we miss them**: barcode scanning, separate lists for other shops (Lidl, Rossmann).

## Lista

- Typed text is split into name and amount: `mleko 2`, `2 mleka`, `ser 300 g`. A comma separates things. Polish accents are ignored.
- A different ending ("mleka", "bułek") finds the known product. A likely typo is only asked about ("Chodziło o Mleko?"), never replaced without a yes. A word we have a picture for ("mięso", "wódka") is a real word, so it is never taken for a typo ("miso", "woda"). Words that change inside ("cukru") are not understood. A product really called "7 days" keeps its number.
- While the app is in Polish, the English names help only from the start of a word: "sera" must not offer Chrzan because of hor*sera*dish.
- There is no separate search here: the same box says under a suggestion that it is already on the list, and how much, or in the basket. Two text boxes would only be mixed up.
- A tap on the box ticks a thing, and it moves to "W koszyku" at the bottom. A tap on the name opens its page.
- − and + work in steps of one piece or 100 g and never remove a thing. Removing is on its page.
- One large button at the bottom is always the next step: "W sklepie", or "Koniec zakupów" when everything is ticked. How far we are stands at the top, next to Chomik.
- With nothing on the list and no trip yet, the screen says to start with "W domu".

### W sklepie (shop mode)

- The whole row ticks a thing. No row moves until nothing was tapped for 2.5 seconds, and each tick can be undone.
- Nothing here changes amounts or removes things by accident. The top bar stays in view, and its "+" adds a thing.
- "Koniec zakupów" is pale until something is ticked. Ticked things leave the list and are saved as a trip; the rest stays, and "Lista" opens.

### List as text

- "Wyślij" leaves out what is already in the basket.
- "Wklej" takes one thing per line or separated by commas, with `x6`, `500 g` or `(a note)`. It shows what it found before adding, and rows can be left out.
- A pasted amount replaces the one on the list, so pasting twice changes nothing.

### From Przepisnik

- Its "Wyślij do Shopki" button leaves plain text, one thing per line, in `localStorage` under `shopka.inbox`, and opens `#/inbox`. A line on "Lista" says that it waits, until it is added or skipped.
- Unlike a pasted list, it never makes an amount smaller, and it keeps our note.

### Hints

- **Closed shops**: shown when shops are closed today or tomorrow. The rules are holidays and art. 7 of the act on Sunday trading (Dz.U. 2025 poz. 301): open on the last Sunday of January, April, June and August, the Sunday before Easter, and the three before Christmas Eve. On Holy Saturday it adds "tylko do 14:00". If the law changes, change `lib/days.ts`.
- **"Kończy się?"**: for things bought on at least three days, once the usual (median) gap between them has passed. After three such gaps the hint goes away.
- **Backup**: 30 days after the last backup file, or after the first trip. "Później" hides it for 7 days.

## W domu

| Tile | Meaning |
|---|---|
| green, tick, "jest" | We have it |
| yellow, basket, "kupić" | It is on the list |
| white, full basket, "w koszyku" | Ticked in the shop, not brought home yet |

- The state stands on its own darker strip at the bottom of the tile, so it never reads as part of a long name. The strip is one line high; when it is too narrow for the icon and the text, the icon goes.
- Names in the catalog are short enough for two lines on a tile at 360 px, without breaking a word. When a shorter everyday name exists, we use it ("Płyn do podłóg"); otherwise a clear abbreviation ("Mąka ziemniacz."), of one word at most. The tiles in "Dom i chemia" are wider, so nothing there needs one. The full name and every earlier one stay among the other names, so typing them and lists from others still work.
- A tile has no state of its own: it shows whether its product is on the list. The two screens can therefore never disagree.
- Three tabs: "Jedzenie", "Azjatyckie" and "Dom i chemia". The tab follows from the tile's place: "Zmywarka", "Ekspres", "Pralka", "Sprzątanie" and "Pielęgnacja" are in the last tab, "Lodówka", "Szafka", "Szafa" and "Zamrażarka" in the first. "Azjatyckie" is one place with a tab of its own, so it has no heading. Nothing extra is saved.
- Milk and water have their own usual place, "Szafa". When a place is added, tiles still in the old usual place move there once; one put elsewhere by hand stays.
- "Pielęgnacja" is the usual place of the whole section "Higiena". Only "Mydło w płynie" is in "Sprzątanie", next to the washing-up liquid: it stands at the sink.
- "Azjatyckie" is both a section of the list and a tab in "W domu", because we buy those things online, apart from the rest: "Dorzuć wszystko" in one does not touch the other. It comes last, so on the list it does not stand between the things from the shop. On phones in use, soy sauce and things of this kind written by hand moved there once. Only the things we always have got a tile; what our recipes need now and then (kimchi, wakame) is known, but has none, so "W domu" stays short.
- "Mydło" alone means the bar ("Mydło w kostce").
- "Dorzuć wszystko", "Wszystko jest" and Chomik's mood count only the open tab, so nothing changes out of sight. The yellow number on a tab says how many of its things are still to buy.
- A new tile the catalog does not know goes to the tab it was typed in ("makaron soba" in "Azjatyckie" stays there). A known one goes to its own place, and that tab opens.
- "Wszystko jest" leaves alone what is already in the basket.
- When the starter tiles grow, phones already in use get only the added ones, once. A tile removed by hand stays removed.
- A tile is added with the button at the bottom, or with "Kupujemy stale" on any product. "Zmień" opens a tile to change its amount or place.
- The magnifying glass opens a search in all three tabs at once, because it is not always clear which tab a thing is in. It finds other endings and typos like the text box on "Lista", and a tap on a tile does the same as in its tab. Opened while "Zmień" is on, a tap opens the product instead. When there is no such tile, the button below adds one with the typed name.

## Product page

- Opened with a tap on a name in "Lista", or with "Zmień" in "W domu": the amount and note, the tile, and rarely changed settings folded under "Więcej ustawień".
- The pack size turns "mleko 2 l" into two pieces, also in lists from Przepisnik.
- The first amount is what people usually buy: 200 g of ham, 1,5 kg of potatoes, ten eggs. It is in the catalog, and the tile keeps its own once changed. What is cut or weighed at the counter (cold cuts, "Ser żółty", mince) is sold by weight; what mostly comes packed (Parówki, Kabanosy, Feta) is counted in packs.
- A new name takes the weight of its first word ("Szynka parmeńska": 200 g), but not a number of pieces ("Woda utleniona" is not six bottles).
- When cold cuts, "Ser żółty" and mince changed from pieces to weight, phones in use got it once, also on the list and in past shopping. One with an amount or pack size set by hand stayed in pieces.
- Changing how a product is sold (pieces or weight) sets its amounts again, because they would mean something else.

## Poprzednie zakupy

- The last 300 trips by month: only what was bought and how much. "Kończy się?" and the backup reminder are counted from them, so a wrong one can be removed.
- It is opened from the settings, because it is rarely needed.
- Prices saved by older versions, on a phone or in a backup file, are left out when they are loaded. Everything else stays.

## Chomik

His cheeks are the progress bar.

| Mood | When |
|---|---|
| hungry, flat cheeks | nothing in the basket yet |
| chewing, cheeks growing | part of the list is ticked |
| stuffed and happy | everything is ticked, or everything is at home |
| asleep | the list is empty |

## Pictures

- Every product has a picture of its own, so it can be found without reading. An emoji is used where it shows exactly that thing; the rest are our drawings, mostly the package as it stands on the shelf.
- Emoji newer than Emoji 12 are not used: older phones show an empty box.
- Pictures sit on a light plate, also in the dark theme, so they are clear on yellow, green and dark.
- A new thing gets the picture that fits its name ("Szampon dla dzieci": shampoo). While it is typed, twelve pictures wait below: those that fit, then plain packages. Choosing one is never needed. They are hidden while three or more known things still fit, because then it is probably one of those.
- The words that come first count more ("sos pomidorowy" is a sauce), and what stands after "bez" is ignored.
- A tap on the picture on a product's page shows all of them. "Dobierz sam" goes back to the automatic one.
- Tabs, settings and "list as text" have coloured pictures. Buttons that do something (−, +, back, close) stay plain lines.

## Look

- Pale mint background, white cards, Nunito, large round buttons. Each of our apps has its own colour, and Shopka is green.
- Yellow means only "to buy". Meaning never depends on colour alone.
- Every tap target is at least 44 px, usable with one thumb while pushing a trolley.
- "Tekst: większy" makes all text 20% larger.
- Animations stop when the phone asks for reduced motion.
- No ladybirds, logos or brand colours: those belong to Biedronka. The shop is only mentioned by name.
