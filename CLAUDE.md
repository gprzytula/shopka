# Shopka

Shopping list PWA for Android phones, made for Polish shops, with a hamster mascot (Chomik). Static site on GitHub Pages, **public repo**, no server, no login. Live: https://gprzytula.github.io/shopka/

[DESIGN.md](DESIGN.md) says how the app works and what is planned; read it before changing behaviour and update it afterwards. `README.md` and `docs/` are for visitors.

## Where things stand

Version 1.5 is published: Lista, W domu, Ceny, shop mode, list as text, lists from Przepisnik, trips and spending, backup, two languages, dark mode, offline. Everything planned so far is built; ideas for later are under "Planned" in DESIGN.md.

Decided, do not bring back without asking: no syncing between phones (the list goes as plain text, by SMS), no scraping of Biedronka prices (they are typed by hand), no accounts.

Sister apps by the same owner, same style and address: [randomka](https://github.com/gprzytula/randomka) (same stack, the setup was copied from it), [przepisnik](https://github.com/gprzytula/przepisnik) (recipes), [gudnajtka](https://github.com/gprzytula/gudnajtka) (bedtime puzzles).

## Commands

- `npm run dev`: dev server
- `npm test`: Vitest, pure logic in `tests/`
- `npm run build`: types and build, must pass before pushing
- `npm run icons`: PNG icons from `public/icon.svg`

To build with the published address in Git Bash: `MSYS_NO_PATHCONV=1 BASE_PATH=/shopka/ npm run build`.

## Publishing

A push to `main` tests, builds and publishes the site in about a minute (`.github/workflows/deploy.yml`). **Ask the owner before committing or pushing.** Before a push, look for private data in the changes: this repo is public. Afterwards check that the run succeeded and the page loads. Installed phones update by themselves the next time the app is opened with internet.

## Layout

```
src/
  state.ts        saved state (signal), update() with undo, hash routes, tab/go/back
  i18n.ts         every text (pl, en), money(), dates
  types.ts        data model
  lib/ops.ts      every change of the state, as pure functions; starter tiles; list as text
  lib/price.ts    promotions, cost, price history
  lib/parse.ts    "mleko 2", "2 mleka", "4,99"
  lib/match.ts    other endings and typos: "mleka", "mlecko"
  lib/catalog.ts  known products, sections, starter tiles
  lib/days.ts     dates, days when shops are closed
  lib/trips.ts    spending by month, what runs out, backup reminder
  lib/store.ts    load, save, cleaning of saved data and backups
  components/     one file per screen, plus Hamster, QuickAdd, ui
```

## Adding products or starter tiles

1. One line in `RAW` in `lib/catalog.ts`, under its section: `id|Polish|English|emoji|size|other names`. Size is `kg` (sold by weight), one pack (`500 g`, `1000 ml`) or empty. Look first: the product may be there under another name.
2. Other names are for the singular, common misspellings and old names, so typing them finds this product. A name may belong to one product only. No brackets or commas in names: they would break the list as text.
3. For a tile in "W domu", also add it to `STARTER_TILES` with `since` one higher than `STARTER_VERSION`, and raise `STARTER_VERSION`. Phones in use then get it once.
4. Update the number of tiles in the test and in DESIGN.md.

## Rules

- Money is whole grosze. An amount is pieces, or grams for things sold by weight.
- The state changes only through `update()`; the logic goes in `lib/` with a test.
- **Never break saved data**: key `shopka.v1`. A new field must be read in `clean()` in `lib/store.ts`, or it is lost at the next start. Never rename or reuse a catalog id (its names may change).
- Other apps live on the same address: storage keys and cache names start with `shopka`.
- A tile in "W domu" has no state of its own; it is yellow because its product is on the list.
- `shopka.inbox` and `#/inbox` are used by Przepisnik (`src/lib/shopka.ts` there): change both apps together.
- Text sizes in `styles.css` are in rem, so the larger text works.
- Every text goes in `i18n.ts` in both languages. Polish is the default.
- Yellow means only "to buy" and "on promotion". Tap targets are at least 44 px. Check at 320 and 375 px, light and dark.
- The catalog has no prices: made-up prices would give false totals. No Biedronka logo, ladybird or colours.
- Pasted lists and backup files are untrusted: clean them, never use `innerHTML`.
- No personal data in the repo or in commit messages. Few dependencies; workflow actions pinned to a commit.

## Good to know

- Offline use can be tested on `npm run preview` (stop the server, reload). In the Claude browser pane it fails to register on the published address, for the sister apps too; test that on a phone.
- Not yet tried on a real phone: installing, vibration, the screen staying on, the share menu. Delete this line when the owner confirms them.
- `npm audit` lists `glob` and `minimatch` (moderate): they come with the offline plugin, run only during the build and are not in the app.
