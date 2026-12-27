# Shopka

Shopping list PWA for Android phones, made for Polish shops, with a hamster mascot (Chomik). Static site on GitHub Pages, **public repo**, no server, no login. Live: https://gprzytula.github.io/shopka/

- [README.md](README.md): every feature, for visitors.
- [DESIGN.md](DESIGN.md): the rules and reasons behind each screen, ideas for later, and what is left out on purpose. Read it before changing behaviour.

Do not bring back without asking: prices (also promotions, totals and spending), syncing between phones, accounts.

## Commands

Needs Node 22.12 or newer, even (LTS) versions only. Run `npm ci` first.

- `npm run dev`: dev server
- `npm test`: Vitest, pure logic in `tests/`
- `npm run build`: types and build, must pass before pushing
- `npm run icons`: PNG icons from `public/icon.svg`

To build with the published address in Git Bash: `MSYS_NO_PATHCONV=1 BASE_PATH=/shopka/ npm run build`.

## Layout

```
src/
  main.tsx        start: theme, language, text size, service worker
  App.tsx         picks the screen from the route, tabs, messages
  state.ts        saved state (signal), update() with undo, routes, tab/go/back, inbox
  types.ts        data model
  i18n.ts         every text (pl, en), dates
  styles.css      all styles, light and dark
  lib/            pure logic, no DOM
    ops.ts        changes of the state, search, list as text
    trips.ts      past shopping by month, what runs out, backup reminder
    days.ts       dates, days when shops are closed
    parse.ts      "mleko 2", "2 mleka", "ser 300 g"
    match.ts      other endings and typos: "mleka", "mlecko"
    norm.ts       text without accents, slugs
    catalog.ts    known products, sections, starter tiles
    icons.ts      every picture with its names, which one fits a typed name
    store.ts      load, save, cleaning of saved data and backups
  components/     screens, plus Hamster, QuickAdd, ui (shared parts) and art (our drawings)
tests/            one file per topic: days, icons, ops, trips
dev/pictures.html every picture at its real sizes, on the dev server only
```

| Route | Screen | File |
|---|---|---|
| `#/list` | Lista | `ListView.tsx` |
| `#/shop` | W sklepie | `ListView.tsx` (`ShopView`) |
| `#/text`, `#/inbox` | list as text, list from Przepisnik | `TextPage.tsx` |
| `#/home`, `#/tile` | W domu, new tile | `HomeView.tsx` |
| `#/find`, `#/find/edit` | search in all tiles; with `edit` a tap opens the product | `HomeView.tsx` (`FindTile`) |
| `#/p/<id>` | product | `ProductPage.tsx` |
| `#/trips` | Poprzednie zakupy, from the settings | `TripsPage.tsx` |
| `#/settings` | settings | `Settings.tsx` |

## Rules

**Data**
- **Never break saved data** (key `shopka.v1`): phones in use have it. Never rename or reuse a catalog id; its names may change.
- The state changes only through `update()`. The logic goes in `lib/`, with a test.
- An amount is pieces, or grams for things sold by weight.
- A product is on the list at most once. A tile in "W domu" has no state of its own.
- Pasted lists and backup files are untrusted: clean them, never use `innerHTML`.
- A picture is an emoji or the name of a drawing in `art.ts`. Phones save it (`Product.icon`): never rename or remove one.
- Old saves and backups can still hold `price`, `promo`, `history`, `paid`, `total` and `saved`. `clean()` leaves them out: do not give these names a new meaning.

**Shared address**
- Our other apps live on the same address: storage keys and cache names start with `shopka`.
- `shopka.inbox` and `#/inbox` are used by [przepisnik](https://github.com/gprzytula/przepisnik) (`src/lib/shopka.ts` there): change both apps together.

**Look and texts**
- Every text goes in `i18n.ts` in both languages. Polish is the default.
- Text sizes in `styles.css` are in rem, so the larger text works.
- Yellow means only "to buy" (pictures of things may be yellow). Tap targets are at least 44 px.
- No two products share a picture. Pictures always sit on a light plate (`.pic`).
- No Biedronka logo, ladybird or colours.

**Repo**
- No personal data in the repo or in commit messages.
- Few dependencies; workflow actions pinned to a commit.
- The built page may load and call only our own address (`POLICY` in `vite.config.ts`). Inline scripts are blocked too.

## Adding a feature

1. Logic in `lib/` with a test, then the screen.
2. A new saved field: add it to `types.ts` and read it in `clean()` in `lib/store.ts`, or it is lost at the next start. Phones in use do not have it yet, so it needs a default or `?`.
3. A new screen: add it to `View` and to the `isTab` pattern in `App.tsx`, and to the route table above.
4. Check at 320 and 375 px, light and dark, normal and larger text.
5. Update README (features) and DESIGN (rules). If a screen in `docs/screenshots/` changed, take it again: 375 × 780 px, made-up data only.

## Adding products, tiles or pictures

Use the skill `add-items` ([.claude/skills/add-items/SKILL.md](.claude/skills/add-items/SKILL.md)): the line in the catalog, a picture in our style, starter tiles, and the checks.

## Publishing

A push to `main` tests, builds and publishes the site in about a minute (`.github/workflows/deploy.yml`). **Ask the owner before committing or pushing.** Before a push, look for private data in the changes. Afterwards check that the run succeeded and the page loads. Installed phones update by themselves the next time the app is opened with internet.

## Good to know

- Offline use can be tested on `npm run preview` (stop the server, reload). In the Claude browser pane it does not register on the published address; test that on a phone.
- Not yet tried on a real phone: installing, vibration, the screen staying on, the share menu, whether the phone's own text size changes the app, and whether Przepisnik opens the installed app. Delete what the owner confirms.
- `npm audit` reports nothing. `overrides` forces `glob` 14.0.9, newer than the offline plugin asks for; remove it once `workbox-build` requires a fixed version itself.
