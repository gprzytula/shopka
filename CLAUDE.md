# Shopka

Shopping list PWA for Android phones, made for Polish shops. Static site on GitHub Pages, **public repo**, no server, no login. Live: https://gprzytula.github.io/shopka/

[DESIGN.md](DESIGN.md) says how the app works. Update it when behaviour changes; it describes how things are now, plus what is planned.

## Commands

- `npm run dev`: dev server
- `npm test`: Vitest, pure logic in `tests/`
- `npm run build`: types and build, must pass before pushing
- `npm run icons`: PNG icons from `public/icon.svg`

A push to `main` publishes the site (`.github/workflows/deploy.yml`). **Ask before committing or pushing.** To build with the published address in Git Bash: `MSYS_NO_PATHCONV=1 BASE_PATH=/shopka/ npm run build`.

## Layout

```
src/
  state.ts        saved state (signal), update() with undo, hash routes, tab/go/back
  i18n.ts         every text (pl, en), money(), dates
  types.ts        data model
  lib/ops.ts      every change of the state, as pure functions; list as text
  lib/price.ts    promotions, cost, price history
  lib/parse.ts    "mleko 2", "4,99"
  lib/catalog.ts  starter products, sections, first tiles
  lib/store.ts    load, save, cleaning of saved data and backups
  components/     one file per screen, plus Hamster, QuickAdd, ui
```

## Rules

- Money is whole grosze. An amount is pieces, or grams for things sold by weight.
- The state changes only through `update()`; the logic goes in `lib/` with a test.
- **Never break saved data**: key `shopka.v1`. A new field must be read in `lib/store.ts`, or it is lost at the next start. Never rename or reuse a catalog id.
- Other apps live on the same address: storage keys and cache names start with `shopka`.
- A tile in "W domu" has no state of its own; it is yellow because its product is on the list.
- Yellow means only "to buy" and "on promotion". Tap targets are at least 44 px. Check at 320 and 375 px, light and dark.
- The catalog has no prices: made-up prices would give false totals. No Biedronka logo, ladybird or colours.
- Pasted lists and backup files are untrusted: clean them, never use `innerHTML`.
- No personal data in the repo or in commit messages. Few dependencies; workflow actions pinned to a commit.
- `npm audit` lists `glob` and `minimatch` (moderate): they come with the offline plugin, run only during the build and are not in the app.
