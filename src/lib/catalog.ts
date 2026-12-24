import type { PlaceId, SectionId, Sold } from '../types';

export interface CatalogEntry {
  id: string;
  pl: string;
  en: string;
  /** an emoji, or the name of a drawing in `components/art.ts` */
  icon: string;
  /** other ways to write it: singular, old names */
  also?: string[];
  section: SectionId;
  sold: Sold;
  /** how much we usually buy: pieces, or grams for a product sold by weight */
  qty: number;
  pack?: { qty: number; unit: 'g' | 'ml' };
}

export const SECTIONS: Record<SectionId, { icon: string; place: PlaceId }> = {
  produce: { icon: '🥕', place: 'fridge' },
  bakery: { icon: '🍞', place: 'cupboard' },
  dairy: { icon: 'milk', place: 'fridge' },
  meat: { icon: '🍗', place: 'fridge' },
  frozen: { icon: '🧊', place: 'freezer' },
  dry: { icon: '🥫', place: 'cupboard' },
  sauces: { icon: 'jar', place: 'cupboard' },
  sweets: { icon: '🍪', place: 'cupboard' },
  drinks: { icon: '🧃', place: 'cupboard' },
  household: { icon: '🧽', place: 'clean' },
  hygiene: { icon: '🧴', place: 'care' },
  other: { icon: '🛍️', place: 'cupboard' },
  // bought online, apart from the rest, so it comes last
  asian: { icon: '🥢', place: 'asian' },
};
export const SECTION_IDS = Object.keys(SECTIONS) as SectionId[];
export type TileGroup = 'food' | 'asian' | 'nonfood';
/** The tabs of "W domu", and the places in each. */
export const TILE_GROUPS: Record<TileGroup, PlaceId[]> = {
  food: ['fridge', 'cupboard', 'wardrobe', 'freezer'],
  asian: ['asian'],
  nonfood: ['dishwasher', 'coffee', 'laundry', 'clean', 'care'],
};
export const PLACE_IDS: PlaceId[] = Object.values(TILE_GROUPS).flat();

/** Products kept somewhere else than the rest of their section. */
export const OWN_PLACE = new Map<string, PlaceId>(Object.entries({
  fridge: ['guacamole'],
  wardrobe: ['milk', 'water'],
  dishwasher: ['dishwasher-liquid', 'dishwasher-tablets', 'dishwasher-cleaner', 'rinse-aid'],
  coffee: ['coffee-machine-tablets', 'descaling-tablets'],
  laundry: ['washing-liquid', 'washing-liquid-black', 'washing-liquid-colour', 'fabric-softener', 'washing-machine-cleaner'],
  clean: ['liquid-soap'],
}).flatMap(([place, ids]) => ids.map((id): [string, PlaceId] => [id, place as PlaceId])));

// id | Polish | English | picture | size | other names
// size: "kg" = sold by weight, usually 500 g; "kg 200" = usually 200 g; "500 g" = one pack; "x10" = usually ten pieces;
// "1000 ml x2" = usually two such packs; nothing = one piece, packs differ
// The picture is an emoji, or * for our own drawing with the same name as the id. No two products share one.
const RAW: Partial<Record<SectionId, string>> = {
  produce: `
tomatoes|Pomidory|Tomatoes|🍅|kg|pomidor,tomato
cherry-tomatoes|Pomidorki koktajlowe|Cherry tomatoes|*|250 g
cucumber|Ogórek szklarniowy|Cucumber|🥒||ogórek szklarn.,ogórek,ogórki
pickling-cucumbers|Ogórki gruntowe|Small cucumbers|*|kg
potatoes|Ziemniaki|Potatoes|🥔|kg 1500|ziemniak
carrots|Marchew|Carrots|🥕|kg
parsley-root|Pietruszka korzeń|Parsley root|*|kg 200
celeriac|Seler|Celeriac|*|kg
onion|Cebula|Onions|🧅|kg|cebule,onion
red-onion|Czerwona cebula|Red onions|*|kg|cebula czerwona
green-onion|Dymka|Spring onions|*||spring onion,scallions,cebula dymka,cebulka dymka
spring-onion|Szczypiorek|Chives|*|
garlic|Czosnek|Garlic|🧄|
pepper|Papryka|Peppers|*|kg|papryki,pepper
courgette|Cukinia|Courgette|*|kg
broccoli|Brokuł|Broccoli|🥦|
cooked-beetroot|Buraki gotowane|Cooked beetroot|*||buraki,burak
cauliflower|Kalafior|Cauliflower|*|
cabbage|Kapusta|Cabbage|*|
napa-cabbage|Kapusta pekińska|Napa cabbage|*|
lettuce|Sałata|Lettuce|🥬|
rocket|Rukola|Rocket|*|
spinach|Szpinak|Spinach|*|
mushrooms|Pieczarki|Mushrooms|*|500 g
parsley|Natka pietruszki|Parsley|🌿|
dill|Koperek|Dill|*||koper
bean-sprouts|Kiełki fasoli mung|Mung bean sprouts|*||kiełki mung
ginger|Imbir|Ginger|*|kg 100
avocado|Awokado|Avocado|🥑||avocados
apples|Jabłka|Apples|🍎|kg 1000
bananas|Banany|Bananas|🍌|kg 1000|banan,banana
oranges|Pomarańcze|Oranges|*|kg 1000
mandarins|Mandarynki|Mandarins|🍊|kg 1000
lemon|Cytryna|Lemons|🍋|kg 300
lime|Limonka|Limes|*|
grapes|Winogrona|Grapes|🍇|kg
pears|Gruszki|Pears|🍐|kg
strawberries|Truskawki|Strawberries|🍓|500 g
blueberries|Borówki|Blueberries|*|250 g`,
  bakery: `
bread|Chleb|Bread|🍞|
rolls|Bułki|Bread rolls|*|x4
kajzerka|Kajzerki|Kaiser rolls|*|x4
baguette|Bagietka|Baguette|🥖|
toast-bread|Chleb tostowy|Toast bread|*|500 g
tortilla|Wrapy do tortilli|Tortilla wraps|*||tortilla,tortille,tortillas,wrapy,wrappy,wraps,wrappy do tortilli
pizza-bases|Placki do pizzy|Pizza bases|*||placek do pizzy,spód do pizzy,spody do pizzy,placki na pizzę,placek na pizzę,spody na pizzę,spód na pizzę
crispbread|Pieczywo chrupkie|Crispbread|*||chleb chrupki,wasa,pieczywo wasa
croissant|Croissant|Croissants|🥐|
donut|Pączki|Doughnuts|*|`,
  dairy: `
milk|Mleko|Milk|*|1000 ml x2
butter|Masło|Butter|🧈|200 g
cheese|Ser żółty|Cheese|🧀|kg 200
cheese-block|Ser w kawałku|Block of cheese|*|kg 300
cottage-cheese|Twaróg|Curd cheese|*|250 g
country-cheese|Serek wiejski|Cottage cheese|*|200 g
grani|Serek Grani|Grani cheese|*||grani
almette|Serek à la Almette|Almette-style cheese|*||almette-style soft cheese,almette,serek almette,biały serek ala almette,biały serek ala amette
cream-cheese|Serek śmietank.|Cream cheese|*||serek śmietankowy
mozzarella|Mozzarella|Mozzarella|*|125 g
feta|Ser feta|Feta|*|
goat-cheese|Ser kozi|Goat cheese|*||kozi ser,serek kozi
parmesan|Parmezan|Parmesan|*|
mascarpone|Mascarpone|Mascarpone|*||serek mascarpone,ser mascarpone
ricotta|Ricotta|Ricotta|*||ser ricotta,serek ricotta
halloumi|Halloumi|Halloumi|*||ser halloumi,hallumi,haloumi,halumi
yogurt|Jogurt naturalny|Natural yogurt|*|x2
fruit-yogurt|Jogurt owocowy|Fruit yogurt|*|
skyr|Skyr|Skyr|*|
kefir|Kefir|Kefir|*|
buttermilk|Maślanka|Buttermilk|*||maślanka naturalna
cream-18|Śmietana 18%|Soured cream|*|
cream-30|Śmietanka 30%|Whipping cream|*|
eggs|Jajka|Eggs|🥚|x10|jajko,jaja,jaj,egg
tofu|Tofu|Tofu|*|
margarine|Margaryna|Margarine|*|250 g`,
  meat: `
chicken-breast|Filet z kurczaka|Chicken breast fillet|*|kg|filet z piersi kurczaka,pierś z kurczaka,chicken breast
chicken-thighs|Udka z kurczaka|Chicken thighs|🍗|kg 1000
minced-meat|Mięso mielone|Minced meat|*|kg
minced-beef|Wołowina mielona|Minced beef|*|kg|mielona wołowina,mięso mielone wołowe
pork-loin|Schab|Pork loin|*|kg
pork-neck|Karkówka|Pork neck|*|kg
pork-shoulder|Łopatka wieprzowa|Pork shoulder|*|kg|łopatka
beef|Wołowina|Beef|🥩|kg
sopocka|Polędwica sopocka|Sopocka pork loin|*|kg 200|sopocka
ham|Szynka|Ham|*|kg 200
bacon|Boczek|Bacon|🥓|kg 200
sausage|Kiełbasa|Sausage|*|kg
frankfurters|Parówki|Frankfurters|*|
kabanosy|Kabanosy|Kabanos sausages|*|
salmon|Łosoś|Salmon|*|kg
smoked-salmon|Łosoś wędz. na zimno|Smoked salmon|*||cold-smoked salmon,łosoś wędzony na zimno,łosoś wędzony,łosoś wędzony na zimno plastry
hot-smoked-salmon|Łosoś wędz. na gorąco|Hot-smoked salmon|*||łosoś wędzony na gorąco,łosoś wędzony na ciepło,łosoś na gorąco
herring|Śledzie|Herring|🐟|
shrimp|Krewetki|Prawns|🦐|`,
  frozen: `
frozen-vegetables|Mrożone warzywa|Frozen vegetables|*|
frozen-fruit|Mrożone owoce|Frozen fruit|*|
fries|Frytki|Chips|🍟|
frozen-pizza|Pizza mrożona|Frozen pizza|🍕|
pierogi|Pierogi|Pierogi|🥟|
ice-cream|Lody|Ice cream|🍦|
fish-fingers|Paluszki rybne|Fish fingers|*|`,
  dry: `
pasta|Makaron|Pasta|🍝|500 g
rice|Ryż|Rice|🍚|1000 g
buckwheat|Kasza gryczana|Buckwheat|*|
semolina|Kasza manna|Semolina|*||manna,kaszka manna,kasza manna błyskawiczna
flour|Mąka|Flour|*|1000 g|mąka pszenna
corn-flour|Mąka kukurydz.|Maize flour|*||corn flour,mąka kukurydziana
potato-starch|Mąka ziemniacz.|Potato starch|*||mąka ziemniaczana,skrobia ziemniaczana
baking-powder|Proszek do pieczenia|Baking powder|*|
sugar|Cukier|Sugar|*|1000 g
icing-sugar|Cukier puder|Icing sugar|*|
jelly|Galaretka|Jelly|*||galaretka w proszku
salt|Sól|Salt|🧂|
oats|Płatki owsiane|Oats|*|
cereal|Płatki śniadaniowe|Breakfast cereal|🥣||płatki śniadan.
matcha-granola|Granola matcha|Matcha granola|*||musli granola matcha,musli matcha,granola o smaku matcha,musli granola o smaku matcha,musli granola matcha smak,matcha muesli
oil|Olej|Oil|*|1000 ml
rapeseed-oil|Olej rzepakowy|Rapeseed oil|*|1000 ml
olive-oil|Oliwa z oliwek|Olive oil|*||oliwa
canned-tomatoes|Pomidory w puszce|Tinned tomatoes|🥫|400 g
sweetcorn|Kukurydza w puszce|Tinned sweetcorn|*||kukurydza,sweetcorn
beans|Fasola|Beans|*|
chickpeas|Ciecierzyca|Chickpeas|*|
lentils|Soczewica|Lentils|*|
tuna|Tuńczyk|Tuna|*|
instant-noodles|Zupka chińska|Instant noodles|🍜|
black-pepper|Pieprz|Black pepper|*|
white-pepper|Pieprz biały|White pepper|*||biały pieprz
sweet-paprika|Papryka słodka|Sweet paprika|*||papryka słodka mielona,papryka mielona słodka,słodka papryka
hot-paprika|Papryka ostra|Hot paprika|*||papryka ostra mielona,papryka mielona ostra,ostra papryka
cumin|Kumin|Cumin|*||kmin rzymski,kumin mielony
nutmeg|Gałka muszkat.|Nutmeg|*||gałka muszkatołowa
garlic-granules|Czosnek granul.|Garlic granules|*||czosnek granulowany,czosnek w proszku
bouillon-powder|Bulion w proszku|Bouillon powder|*|
stock-cubes|Kostki rosołowe|Stock cubes|*|`,
  sauces: `
ketchup|Ketchup|Ketchup|*|
mayonnaise|Majonez|Mayonnaise|*|
vegan-mayo|Majonez wege|Vegan mayo|*||majonez wegański,wege majonez
mustard|Musztarda|Mustard|*|
horseradish|Chrzan|Horseradish|*||chrzan tarty
tomato-paste|Koncentrat pomidorowy|Tomato paste|*||koncentrat pomid.
passata|Passata|Passata|*|
pesto|Pesto|Pesto|*|
olives|Oliwki|Olives|*||oliwka
hummus|Hummus|Hummus|*|
guacamole|Guacamole|Guacamole|*|
peanut-butter|Masło orzechowe|Peanut butter|*|
jam|Dżem|Jam|*|
honey|Miód|Honey|🍯|
vinegar|Ocet|Vinegar|*|
lemon-juice|Sok z cytryny|Lemon juice|*||koncentrat soku z cytryny,sok cytrynowy
lime-juice|Sok z limonki|Lime juice|*||koncentrat soku z limonki,sok limonkowy`,
  sweets: `
chocolate|Czekolada|Chocolate|🍫|100 g
biscuits|Ciastka|Biscuits|🍪|
sponge-biscuits|Biszkopty|Sponge biscuits|*||biszkopt
crisps|Chipsy|Crisps|*|
nuts|Orzechy|Nuts|🥜|
raisins|Rodzynki|Raisins|*||rodzynek,rodzynka
popcorn|Popcorn|Popcorn|🍿|
gummies|Żelki|Gummy sweets|*|`,
  drinks: `
water|Woda|Water|*|1500 ml x6
sparkling-water|Woda gazowana|Sparkling water|*|1500 ml x6
juice|Sok|Juice|🧃|1000 ml
cola|Cola|Cola|*|
cola-zero|Cola Zero|Cola Zero|*||coca-cola zero,coca cola zero
coffee|Kawa|Coffee|☕|
coffee-beans|Kawa w ziarnach|Coffee beans|*|1000 g|kawa ziarnista,kawa w ziarniach
tea|Herbata|Tea|*|
beer|Piwo|Beer|🍺|500 ml
zywiec-zero|Piwo Żywiec Zero|Żywiec Zero beer|*|500 ml|żywiec zero,piwo zero
wine|Wino|Wine|🍷|750 ml
oat-milk|Napój owsiany|Oat drink|*|1000 ml`,
  household: `
toilet-paper|Papier toaletowy|Toilet paper|🧻|
paper-towels|Ręczniki papierowe|Kitchen roll|*|
dish-soap|Płyn do naczyń|Washing-up liquid|*||płyn do mycia naczyń
dishwasher-tablets|Tabletki do zmywarki|Dishwasher tablets|*||tabl. do zmyw.
sponges|Gąbki|Sponges|🧽|
washing-liquid|Płyn do prania|Laundry liquid|*|
washing-liquid-black|Płyn do prania czarnego|Laundry liquid for black|*||płyn do prania - czarne,płyn do prania czarne,płyn do czarnego
washing-liquid-colour|Płyn do prania kolorowego|Laundry liquid for colours|*||płyn do prania - kolorowe,płyn do prania kolorowe,płyn do koloru,płyn do prania kolor
fabric-softener|Płyn do płukania|Fabric softener|*||płyn do płukania prania,płyn do płukania do prania
washing-machine-cleaner|Czyścik do pralki|Washing machine cleaner|*||preparat do czyszczenia pralki,środek do czyszczenia pralki
dishwasher-liquid|Płyn do zmywarki|Dishwasher liquid|*|
rinse-aid|Nabłyszczacz do zmywarki|Dishwasher rinse aid|*||nabłyszczacz,płyn nabłyszczający,płyn nabłyszczający do zmywarki,rinse aid
dishwasher-cleaner|Czyścik do zmywarki|Dishwasher cleaner|*||preparat do czyszczenia zmywarki,środek do czyszczenia zmywarki,czyścik do zmyw.
coffee-machine-tablets|Tabletki czyszczące do ekspresu|Coffee machine cleaning tablets|*||tabl. do czyszcz. ekspresu,tabletki do czyszczenia ekspresu,tabletki do ekspresu
descaling-tablets|Odkamieniacz do ekspresu|Coffee machine descaling tablets|*||tabletki odkamieniające do ekspresu,tabletki odkamieniające,odkamieniacz,tabl. odkam. do ekspresu
floor-cleaner|Płyn do podłóg|All-purpose floor cleaner|*||uniwersalny płyn do podłóg,płyn do podłogi,floor cleaner
glass-cleaner|Płyn do szyb|Glass cleaner|*||płyn do okien
surface-cleaner|Płyn Pronto|Pronto multi-surface cleaner|*||płyn pronto do różnych powierzchni,pronto,płyn do różnych powierzchni
domestos|Domestos|Domestos|*|
drain-cleaner|Kret|Drain cleaner|*||kret do rur,środek do udrażniania rur,preparat do udrażniania rur,udrażniacz do rur,udrażniacz,granulki do rur
cream-cleaner|Mleczko do czyszczenia|Cream cleaner|*|
bin-bags|Worki na śmieci|Bin bags|*|
baking-paper|Papier do pieczenia|Baking paper|*|
aluminium-foil|Folia aluminiowa|Tin foil|*||folia alu,aluminium foil
cling-film|Folia spożywcza|Cling film|*||folia stretch,folia przezroczysta
cat-food|Karma dla kota|Cat food|🐱|
dog-food|Karma dla psa|Dog food|🐶|`,
  hygiene: `
shampoo|Szampon|Shampoo|*|
shower-gel|Żel pod prysznic|Shower gel|🚿|
soap|Mydło w kostce|Bar of soap|🧼||mydło,soap
liquid-soap|Mydło w płynie|Liquid soap|*||mydło do rąk
face-toner|Tonik do twarzy|Face toner|*|
face-cream|Krem do twarzy|Face cream|*|
face-serum|Serum do twarzy|Face serum|*|
eye-cream|Krem pod oczy|Eye cream|*|
eye-serum|Serum pod oczy|Eye serum|*|
toothpaste|Pasta do zębów|Toothpaste|*|
deodorant|Dezodorant|Deodorant|*|
tissues|Chusteczki|Tissues|*|
cotton-pads|Płatki kosmetyczne|Cotton pads|*|
cotton-buds|Patyczki do uszu|Cotton buds|*||patyczki,patyczek do uszu,patyczki higieniczne,patyczki kosmetyczne
pads|Podpaski|Sanitary pads|*|`,
  asian: `
soy-sauce|Sos sojowy|Soy sauce|*|
dark-soy-sauce|Ciemny sos sojowy|Dark soy sauce|*||sos sojowy ciemny
oyster-sauce|Sos ostrygowy|Oyster sauce|*|
fish-sauce|Sos rybny|Fish sauce|*|
mirin|Mirin|Mirin|*|
shaoxing-wine|Wino shaoxing|Shaoxing wine|*||shaoxing,wino ryżowe,wino ryżowe shaoxing
rice-vinegar|Ocet ryżowy|Rice vinegar|*|
sesame-oil|Olej sezamowy|Sesame oil|*|
chilli-oil|Olej chilli|Chilli oil|*||olej chili,olej z chilli
gochujang|Pasta gochujang|Gochujang paste|*||gochujang,pasta paprykowa gochujang
doubanjiang|Pasta doubanjiang|Doubanjiang paste|*||doubanjiang
doenjang|Pasta doenjang|Doenjang paste|*||doenjang
miso|Pasta miso|Miso paste|*||miso
tamarind|Tamarynd|Tamarind paste|*||pasta tamarynd.,pasta tamaryndowa,pasta z tamaryndowca,tamaryndowiec
wasabi|Wasabi|Wasabi|*||pasta wasabi,chrzan wasabi
coconut-milk|Mleko kokosowe|Coconut milk|*||mleczko kokosowe,mleko kokosowe w puszce
tahini|Tahini|Tahini|*||pasta tahini,pasta sezamowa
gochugaru|Papryka gochugaru|Gochugaru chilli flakes|*||gochugaru,papryka chilli gochugaru,papryka chili gochugaru,płatki gochugaru
sriracha|Sos sriracha|Sriracha|*||sriracha,sos chilli sriracha,sos chili sriracha
tonkatsu-sauce|Sos tonkatsu|Tonkatsu sauce|*||tonkatsu
worcester-sauce|Sos Worcester|Worcester sauce|*||worcester,sos worcestershire,worcestershire,worcestershire sauce
kimchi|Kimchi|Kimchi|*|
nori|Nori|Nori|*||glony nori,wodorosty nori,algi nori
wakame|Wakame|Wakame seaweed|*||glony wakame,wodorosty wakame,algi wakame
dashi|Dashi|Dashi stock|*||bulion dashi,hondashi
shiitake|Grzyby shiitake|Shiitake mushrooms|*||shiitake,grzyby shitake,shitake
udon|Makaron udon|Udon noodles|*||udon
rice-noodles|Makaron ryżowy|Rice noodles|*|
egg-noodles|Makaron jajeczny|Egg noodles|*||świeży makaron jajeczny,fresh egg noodles
sushi-rice|Ryż do sushi|Sushi rice|*||ryż krótkoziarnisty
rice-flour|Mąka ryżowa|Rice flour|*|
cornstarch|Skrobia kukurydz.|Cornstarch|*||skrobia kukurydziana
panko|Panko|Panko|*||panko breadcrumbs,panierka panko,bułka tarta panko
curry-roux|Kostki curry|Curry roux|*||kostka curry,kostki curry japońskie,curry japońskie
sesame|Sezam|Sesame seeds|*||nasiona sezamu,ziarna sezamu
msg|Glutaminian sodu|MSG|*||glutaminian`,
};

export const CATALOG: CatalogEntry[] = Object.entries(RAW).flatMap(([section, text]) =>
  text.trim().split('\n').map((line) => {
    const [id, pl, en, picture, size, also] = line.split('|');
    const pack = size.match(/^(\d+) (g|ml)/);
    const weight = size.startsWith('kg');
    const qty = size.match(/(?:^kg |x)(\d+)$/);
    return {
      id, pl, en, icon: picture === '*' ? id : picture,
      section: section as SectionId,
      sold: weight ? 'weight' : 'pcs',
      qty: qty ? +qty[1] : weight ? 500 : 1,
      ...(also && { also: also.split(',') }),
      ...(pack && { pack: { qty: +pack[1], unit: pack[2] as 'g' | 'ml' } }),
    };
  }),
);

export const BY_ID = new Map(CATALOG.map((c) => [c.id, c]));

/** Counted in pieces before version 10, by weight since then. */
export const NOW_BY_WEIGHT = ['cheese', 'minced-meat', 'minced-beef', 'sopocka', 'ham', 'bacon', 'sausage'];

/**
 * Tiles in "W domu" on a new phone. `since` is the version of this list that added a tile:
 * phones with an older one get it at the next start, once, so a removed tile stays removed.
 * The amount is the usual one of the catalog.
 */
export const STARTER_VERSION = 10;
export const STARTER_TILES: { id: string; since: number; place?: PlaceId }[] = [
  ...[
    'butter', 'milk', 'cheese', 'eggs', 'yogurt', 'ham', 'bread', 'water', 'coffee', 'pasta', 'rice', 'toilet-paper', 'dish-soap',
  ].map((id) => ({ id, since: 1 })),
  ...[
    'cottage-cheese', 'grani', 'almette', 'chicken-breast', 'smoked-salmon', 'sopocka',
    'cucumber', 'tomatoes', 'pepper', 'cooked-beetroot', 'avocado', 'vegan-mayo', 'mustard',
  ].map((id) => ({ id, since: 2, place: 'fridge' as const })),
  ...[
    'garlic', 'onion', 'potatoes', 'bananas', 'tortilla', 'pizza-bases', 'flour', 'sweetcorn', 'cola-zero',
  ].map((id) => ({ id, since: 2, place: 'cupboard' as const })),
  ...[
    'coffee-machine-tablets', 'descaling-tablets', 'fabric-softener', 'washing-liquid-black', 'washing-liquid-colour',
    'dishwasher-liquid', 'paper-towels', 'dishwasher-cleaner', 'washing-machine-cleaner', 'floor-cleaner', 'glass-cleaner',
    'surface-cleaner', 'domestos', 'cream-cleaner',
  ].map((id) => ({ id, since: 3, place: OWN_PLACE.get(id) ?? 'clean' })),
  ...[
    'feta', 'goat-cheese', 'guacamole', 'zywiec-zero', 'coffee-beans', 'rapeseed-oil', 'vinegar', 'sugar', 'lemon-juice', 'lime-juice',
    'shampoo', 'shower-gel', 'soap', 'cotton-pads', 'face-toner', 'face-cream', 'face-serum', 'eye-cream', 'eye-serum', 'liquid-soap',
  ].map((id) => ({ id, since: 5 })),
  ...[
    'soy-sauce', 'mirin', 'rice-vinegar', 'sesame-oil', 'gochujang', 'gochugaru', 'sriracha', 'tonkatsu-sauce', 'worcester-sauce', 'nori', 'shiitake',
  ].map((id) => ({ id, since: 6 })),
  ...[
    'oyster-sauce', 'fish-sauce', 'chilli-oil', 'doubanjiang', 'miso', 'tamarind', 'tahini', 'udon', 'rice-noodles', 'rice-flour', 'panko', 'curry-roux', 'sesame', 'msg',
  ].map((id) => ({ id, since: 7 })),
  ...['semolina', 'matcha-granola', 'hot-smoked-salmon'].map((id) => ({ id, since: 8 })),
  ...[
    'cotton-buds', 'aluminium-foil', 'cling-film', 'baking-paper', 'drain-cleaner', 'rinse-aid',
    'minced-meat', 'parmesan', 'oats', 'buckwheat', 'tuna', 'baking-powder', 'olives',
  ].map((id) => ({ id, since: 9 })),
];
