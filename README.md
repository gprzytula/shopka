<p align="center"><img src="docs/banner.svg" alt="Shopka, a shopping list with a hamster" width="800"></p>

<p align="center">
  <b>A cute shopping list that knows what is usually in your fridge.</b><br>
  No account, no ads, and it works offline in the shop.
</p>

<p align="center"><a href="https://gprzytula.github.io/shopka/"><b>🐹 Open the app</b></a></p>

<table align="center">
  <tr>
    <td align="center"><img src="docs/screenshots/list.jpg" alt="Shopping list with sections, prices and a hamster" width="230"></td>
    <td align="center"><img src="docs/screenshots/home.jpg" alt="Tiles of usual things: at home, to buy or in the basket" width="230"></td>
    <td align="center"><img src="docs/screenshots/shop.jpg" alt="Shop mode with large rows and bold amounts" width="230"></td>
  </tr>
  <tr>
    <td align="center"><b>Lista</b>: the shopping list</td><td align="center"><b>W domu</b>: what is at home</td><td align="center"><b>W sklepie</b>: shop mode</td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/price.jpg" alt="Normal price, promotion and price history of butter" width="230"></td>
    <td align="center"><img src="docs/screenshots/recipes.jpg" alt="A list sent from the recipe app, waiting to be added" width="230"></td>
    <td align="center"><img src="docs/screenshots/trips.jpg" alt="Spending by month with every trip, in dark mode" width="230"></td>
  </tr>
  <tr>
    <td align="center"><b>Ceny</b>: prices and promotions</td><td align="center"><b>Lista z Przepisnika</b>: from recipes</td><td align="center"><b>Zakupy i wydatki</b>: spending</td>
  </tr>
</table>

*Shopka* is shop + -ka, and sounds like *szopka*: a nativity scene, or making a scene at the checkout. The mascot is **Chomik**, because in Polish *chomikować* means to hoard. His cheeks fill up as the basket does.

## How it works

1. In **W domu**, tap what is missing. It goes on the list with its usual amount.
2. Add anything else on **Lista**.
3. In the shop, open **W sklepie** and tick things as you go.
4. **Koniec zakupów** saves the trip and marks the usual things as being at home again.

## Features

### 📝 The list

- **Quick add**: type `mleko 2`, `ser 300 g`, or several things at once: `2 mleka, chleb`. Known products are suggested, Polish endings are understood, and a likely typo is asked about.
- **A picture for everything**: every known product has its own, and a new thing gets one that fits its name. You can choose another from more than 350.
- **Shop order**: things are grouped by shop section, in the order you walk. You can change the order.
- **Amounts** change with − and + right on the list. Each thing can have a note, like "the green one".
- **Running total**, with what the promotions save and how many things have no price yet.
- **List as text**: send the list by SMS, or paste one someone sent you.
- **From recipes**: [Przepisnik](https://github.com/gprzytula/przepisnik), our recipe app, sends its shopping list here with one tap.

### 🧀 At home

- **Tiles for usual things**, by place. One tap switches between "at home" and "to buy".
- **Three tabs**: *Jedzenie* for food (fridge, cupboard, wardrobe, freezer), *Azjatyckie* for the Asian things we order online, *Dom i chemia* for the rest (dishwasher, coffee machine, washing machine, cleaning, personal care). Each shows how many things are to buy.
- **Dorzuć wszystko** puts everything in the tab on the list at once, **Wszystko jest** takes it off.
- 94 tiles to start with. Add your own, and set the usual amount and place of each.

### 🛒 In the shop

- **Large rows, and the screen stays on.** A ticked row waits a moment before it moves, so a wrong tap is easy to undo.
- **Add a thing or type a price** without leaving shop mode.
- **After shopping**, one screen asks for the prices that are still missing. You can skip any of them.

### 🏷️ Prices

- **Promotions as shops really do them**: a lower price, a lower price from N pieces, 1 + 1 free, the second one cheaper. Each can have an end date and a "with a card" mark.
- **Hints**: "take 1 more to pay less", or "promotion ends tomorrow".
- **Price per kg or litre**, and a **price history** that shows whether it is really a bargain. Chomik gets stars in his eyes when it is.
- **Trips and spending**: what was bought and what it cost, month by month.

### 🐹 A helpful hamster

- Warns a day before **Polish shops are closed**: holidays and non-trading Sundays.
- Notices what is **probably running out**, from how often you buy it.
- Reminds you about the **backup** once a month.

### ⚙️ Settings

- Polish or English, light or dark, normal or larger text.
- **Backup**: save everything to a file and load it on another phone.

Anything that removes or adds many things can be undone.

## Your data

You type the prices, and everything stays on your phone. There is no server, so nothing is shared between phones unless you send it yourself.

## Install it on Android

Open [the app](https://gprzytula.github.io/shopka/) in Chrome, tap **⋮**, then **Add to Home screen**. Open it once with internet and it is saved for offline use.

## Run it yourself

With Node 22.12 or newer (even versions):

```sh
npm install
npm run dev
```

Built with Vite, Preact and TypeScript. [DESIGN.md](DESIGN.md) explains the rules behind each screen.

---

<sub>Not connected with Biedronka or any other shop.</sub>
