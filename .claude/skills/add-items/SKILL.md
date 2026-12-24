---
name: add-items
description: Adds products to Shopka's catalog, starter tiles to "W domu", or ready pictures for things the catalog does not know, and draws a picture for each in the style of the app. Use whenever the owner wants new items, products, tiles or icons, or says a picture is wrong, unclear or missing ("dodaj produkt", "dodaj kafelek", "zmień ikonę").
---

# Adding items to Shopka

Every item gets its own picture: colourful, and clear at a glance in the shop. Work through the steps in order. Several items at once: do each step for all of them.

## 1. What is being added?

| Wanted | Where |
|---|---|
| A product everyone may type, with a section and size | a line in `RAW`, `src/lib/catalog.ts`; kept elsewhere at home than its section: also `OWN_PLACE` |
| A tile everybody gets in "W domu" | the same line, plus `STARTER_TILES` (step 4) |
| Only a picture, offered when someone types a name we do not know | a line in `MORE`, `src/lib/icons.ts` |
| A better picture for something that exists | only its drawing or its picture column |

Look first: search `catalog.ts` and `icons.ts` for the Polish name, its singular and its English name. If the product is there under another name, add the new name to it instead. If its picture waits in `MORE`, move that line's names to the catalog and delete the line; the drawing stays, and its name must stay the same, because phones may have saved it. So the catalog id has to be the name of that drawing.

## 2. The line

Catalog: `id|Polish|English|picture|size|other names`

- **id**: English, lower case, with dashes. It is saved on phones: never rename or reuse one.
- **Polish**: as on a Polish shopping list, with a capital: plural for things bought by the piece or weight (`Pomidory`), singular otherwise (`Mleko`). No brands, unless people only know it by the brand. No commas or brackets. At most two lines on a tile at 360 px, with no word broken: take a shorter everyday name, or abbreviate ("Mąka ziemniacz."), and put the full name in the other names.
- **picture**: an emoji, or `*` for our drawing with the same name as the id.
- **size**: how it is sold, and how much we usually buy. `kg` (by weight, 500 g), `kg 200` (by weight, 200 g; whole hundreds, as − and + go), one pack (`500 g`, `1000 ml`), `x10` (ten pieces), `1000 ml x2` (two packs), or empty (one piece, packs differ). Cold cuts at the counter: `kg 200`. Changing pieces to weight later also needs a step for phones in use, see `NOW_BY_WEIGHT`.
- **other names**: singular, forms that change inside (`cukru`), old names, common misspellings. One name belongs to one product.
- Put it next to similar things in its section.

Ready picture: `picture|Polish names|English names`, lower case, the plainest name first. A drawing is written by its name, without `*`. A picture that the catalog has can be repeated here to give it more names.

## 3. The picture

**Use an emoji** only when all of this is true:
- it shows exactly this thing (🍌), not a relative (🍄 is a toadstool, not pieczarki);
- no other product has it;
- it is Emoji 12 or older. The test knows most newer ones; check at emojipedia if unsure.

**Otherwise draw it** in `ART`, `src/components/art.ts`, under the heading of its section. The key is the id.

Start from the package, because that is what people look for on the shelf. These exist already, called with colours and a sign for the label:

| Shape | Function | Shape | Function |
|---|---|---|---|
| drinks, oil, sauce bottle | `bottle(body, cap, label, sign)` | yogurt cup | `cup(color, lid, sign)` |
| ketchup, dish soap | `squeeze(body, cap, sign)` | low, wide tub | `tub(color, lid, sign)` |
| jar | `jar(inside, lid, sign, scale, label)` | milk carton | `carton(color, top, sign, scale, label)` |
| tin, flat tin | `can`, `flatCan(color, sign)` | drink can | `tin(color, sign)` |
| crisps, frozen food | `bag(color, sign)` | flour, groats | `paper(color, sign, scale, top)` |
| carton box | `box(color, sign)` | laundry liquid | `jug(color, cap, sign)` |
| trigger spray | `spray(color, head, sign)` | spray can | `aerosol(color, cap, sign)` |
| cream, toothpaste | `tube(color, cap, sign)` | shampoo | `pump(color, cap, sign)` |
| foil, paper | `roll(color, dark, sheet)` | bowl | `bowl(color, inside)` |
| washing machine | `washer(door, sign)` | coffee machine | `coffeeMachine(sign)` |

Signs: `leaf drop flower sparkle snow shirt tomato berry olive fish wheat sun corn bean bubbles plate cow heart toilet tooth nut`, and `text(x, y, size, fill, 'JOG')`. Draw a new sign around 0,0, about 20 wide. Fresh food has no package: draw the thing itself with `p` (path), `l` (line), `c`, `e`, `r`, and place parts with `at(x, y, scale, what, turn)`.

```ts
syrup: () => bottle('#c2185b', '#ffca28', '#ffe3ec', g(c(-4, 3, 5, '#d81b60'), c(5, 2, 5, '#ad1457'), at(1, -6, 0.45, leaf())), 0.72),
```

Rules of the style:
- 48 × 48, filled nearly to the edge (3 to 45). One big shape, at most one sign.
- Strong, flat colours from the constants at the top of the file, one `SHINE` line or a darker side for depth. No outline, no gradients, no thin lines (2 or more).
- **It sits on a white or very pale green plate.** White and pale things need a coloured package, a dish, or an `EDGE` line, or they vanish.
- Different from its neighbours in **shape or main colour**, not only in the sign: similar things stand side by side (śmietana 18% is red, śmietanka 30% is orange).
- The usual colour of the thing helps (milk blue, kefir green), but no logos, brand designs, or anything from Biedronka.
- No words, except a number or short word that really is on the package.

**Then look at it. Always.** Start `shopka-dev` and open `/dev/pictures.html?q=<id>,<neighbours>`: it shows each picture as on a tile, in a list, and at its smallest. Take a screenshot. Could someone name the thing at the smallest size without reading, and tell it from its neighbours? If not, make it bigger, simpler or more colourful, and look again.

## 4. Only for a starter tile

Add it to `STARTER_TILES` with `since` one higher than `STARTER_VERSION`, and raise `STARTER_VERSION`; phones in use then get it once. Its place comes from its section; if it is kept elsewhere at home (milk in Szafa, laundry liquid at Pralka), add it to `OWN_PLACE`. Update the number of tiles in `tests/ops.test.ts` and in the README.

## 5. Check and finish

1. `npm test` and `npm run build`. The tests catch a shared picture, a missing or unused drawing, an emoji too new for older phones, and a name that belongs to two products.
2. In the app, type the Polish name, its singular and one other form in "Lista": the right product and picture must come up. For a ready picture, type a name that contains it.
3. Tell the owner what was added and show the screenshot. Ask before committing or pushing.
