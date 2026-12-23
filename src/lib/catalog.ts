import type { PlaceId, SectionId, Sold } from '../types';

export interface CatalogEntry {
  id: string;
  pl: string;
  en: string;
  emoji: string;
  section: SectionId;
  sold: Sold;
  pack?: { qty: number; unit: 'g' | 'ml' };
}

export const SECTIONS: Record<SectionId, { emoji: string; place: PlaceId }> = {
  produce: { emoji: '🥕', place: 'fridge' },
  bakery: { emoji: '🍞', place: 'cupboard' },
  dairy: { emoji: '🥛', place: 'fridge' },
  meat: { emoji: '🍗', place: 'fridge' },
  frozen: { emoji: '🧊', place: 'freezer' },
  dry: { emoji: '🥫', place: 'cupboard' },
  sauces: { emoji: '🫙', place: 'cupboard' },
  sweets: { emoji: '🍪', place: 'cupboard' },
  drinks: { emoji: '🧃', place: 'cupboard' },
  household: { emoji: '🧽', place: 'clean' },
  hygiene: { emoji: '🧴', place: 'clean' },
  other: { emoji: '🛍️', place: 'cupboard' },
};
export const SECTION_IDS = Object.keys(SECTIONS) as SectionId[];
export const PLACE_IDS: PlaceId[] = ['fridge', 'cupboard', 'freezer', 'clean'];

// id | Polish | English | emoji | kg = sold by weight, or the size of one pack, or nothing
const RAW: Partial<Record<SectionId, string>> = {
  produce: `
tomatoes|Pomidory|Tomatoes|🍅|kg
cherry-tomatoes|Pomidorki koktajlowe|Cherry tomatoes|🍅|250 g
cucumber|Ogórek|Cucumber|🥒|
pickling-cucumbers|Ogórki gruntowe|Small cucumbers|🥒|kg
potatoes|Ziemniaki|Potatoes|🥔|kg
carrots|Marchew|Carrots|🥕|kg
parsley-root|Pietruszka korzeń|Parsley root|🥕|kg
celeriac|Seler|Celeriac|🥔|kg
onion|Cebula|Onions|🧅|kg
spring-onion|Szczypiorek|Spring onions|🌱|
garlic|Czosnek|Garlic|🧄|
pepper|Papryka|Peppers|🫑|kg
courgette|Cukinia|Courgette|🥒|kg
broccoli|Brokuł|Broccoli|🥦|
cauliflower|Kalafior|Cauliflower|🥦|
cabbage|Kapusta|Cabbage|🥬|
napa-cabbage|Kapusta pekińska|Napa cabbage|🥬|
lettuce|Sałata|Lettuce|🥬|
rocket|Rukola|Rocket|🥬|
mushrooms|Pieczarki|Mushrooms|🍄|500 g
parsley|Natka pietruszki|Parsley|🌿|
dill|Koperek|Dill|🌿|
ginger|Imbir|Ginger|🫚|kg
avocado|Awokado|Avocado|🥑|
apples|Jabłka|Apples|🍎|kg
bananas|Banany|Bananas|🍌|kg
oranges|Pomarańcze|Oranges|🍊|kg
mandarins|Mandarynki|Mandarins|🍊|kg
lemon|Cytryna|Lemons|🍋|kg
lime|Limonka|Limes|🍋|
grapes|Winogrona|Grapes|🍇|kg
pears|Gruszki|Pears|🍐|kg
strawberries|Truskawki|Strawberries|🍓|500 g
blueberries|Borówki|Blueberries|🫐|250 g`,
  bakery: `
bread|Chleb|Bread|🍞|
rolls|Bułki|Bread rolls|🥯|
kajzerka|Kajzerki|Kaiser rolls|🥯|
baguette|Bagietka|Baguette|🥖|
toast-bread|Chleb tostowy|Toast bread|🍞|500 g
tortilla|Tortilla|Tortillas|🫓|
croissant|Croissant|Croissants|🥐|
donut|Pączki|Doughnuts|🍩|`,
  dairy: `
milk|Mleko|Milk|🥛|1000 ml
butter|Masło|Butter|🧈|200 g
cheese|Ser żółty|Cheese|🧀|
cheese-block|Ser w kawałku|Block of cheese|🧀|kg
cottage-cheese|Twaróg|Curd cheese|🧀|250 g
country-cheese|Serek wiejski|Cottage cheese|🥣|200 g
cream-cheese|Serek śmietankowy|Cream cheese|🧀|
mozzarella|Mozzarella|Mozzarella|🧀|125 g
feta|Ser feta|Feta|🧀|
parmesan|Parmezan|Parmesan|🧀|
yogurt|Jogurt naturalny|Natural yogurt|🥣|
fruit-yogurt|Jogurt owocowy|Fruit yogurt|🍓|
skyr|Skyr|Skyr|🥣|
kefir|Kefir|Kefir|🥛|
cream-18|Śmietana 18%|Soured cream|🥛|
cream-30|Śmietanka 30%|Whipping cream|🥛|
eggs|Jajka|Eggs|🥚|
tofu|Tofu|Tofu|🧊|`,
  meat: `
chicken-breast|Pierś z kurczaka|Chicken breast|🍗|kg
chicken-thighs|Udka z kurczaka|Chicken thighs|🍗|kg
minced-meat|Mięso mielone|Minced meat|🥩|
pork-loin|Schab|Pork loin|🥩|kg
pork-neck|Karkówka|Pork neck|🥩|kg
beef|Wołowina|Beef|🥩|kg
ham|Szynka|Ham|🥓|
bacon|Boczek|Bacon|🥓|
sausage|Kiełbasa|Sausage|🌭|
frankfurters|Parówki|Frankfurters|🌭|
kabanosy|Kabanosy|Kabanos sausages|🌭|
salmon|Łosoś|Salmon|🐟|kg
smoked-salmon|Łosoś wędzony|Smoked salmon|🐟|
herring|Śledzie|Herring|🐟|
shrimp|Krewetki|Prawns|🦐|`,
  frozen: `
frozen-vegetables|Mrożone warzywa|Frozen vegetables|🥦|
frozen-fruit|Mrożone owoce|Frozen fruit|🫐|
fries|Frytki|Chips|🍟|
frozen-pizza|Pizza mrożona|Frozen pizza|🍕|
pierogi|Pierogi|Pierogi|🥟|
ice-cream|Lody|Ice cream|🍦|
fish-fingers|Paluszki rybne|Fish fingers|🐟|`,
  dry: `
pasta|Makaron|Pasta|🍝|500 g
rice|Ryż|Rice|🍚|1000 g
buckwheat|Kasza gryczana|Buckwheat|🌾|
flour|Mąka|Flour|🌾|1000 g
sugar|Cukier|Sugar|🍚|1000 g
salt|Sól|Salt|🧂|
oats|Płatki owsiane|Oats|🥣|
cereal|Płatki śniadaniowe|Breakfast cereal|🥣|
oil|Olej|Oil|🌻|1000 ml
olive-oil|Oliwa z oliwek|Olive oil|🫒|
canned-tomatoes|Pomidory w puszce|Tinned tomatoes|🥫|400 g
sweetcorn|Kukurydza|Sweetcorn|🌽|
beans|Fasola|Beans|🫘|
chickpeas|Ciecierzyca|Chickpeas|🫘|
tuna|Tuńczyk|Tuna|🐟|
instant-noodles|Zupka chińska|Instant noodles|🍜|
black-pepper|Pieprz|Black pepper|🌶️|
stock-cubes|Kostki rosołowe|Stock cubes|🍲|`,
  sauces: `
ketchup|Ketchup|Ketchup|🍅|
mayonnaise|Majonez|Mayonnaise|🥚|
mustard|Musztarda|Mustard|🌭|
soy-sauce|Sos sojowy|Soy sauce|🥢|
tomato-paste|Koncentrat pomidorowy|Tomato paste|🍅|
passata|Passata|Passata|🍅|
pesto|Pesto|Pesto|🌿|
hummus|Hummus|Hummus|🫘|
peanut-butter|Masło orzechowe|Peanut butter|🥜|
jam|Dżem|Jam|🍓|
honey|Miód|Honey|🍯|
vinegar|Ocet|Vinegar|🍶|`,
  sweets: `
chocolate|Czekolada|Chocolate|🍫|100 g
biscuits|Ciastka|Biscuits|🍪|
crisps|Chipsy|Crisps|🥔|
nuts|Orzechy|Nuts|🥜|
popcorn|Popcorn|Popcorn|🍿|
gummies|Żelki|Gummy sweets|🍬|`,
  drinks: `
water|Woda|Water|💧|1500 ml
sparkling-water|Woda gazowana|Sparkling water|💧|1500 ml
juice|Sok|Juice|🧃|1000 ml
cola|Cola|Cola|🥤|
coffee|Kawa|Coffee|☕|
tea|Herbata|Tea|🍵|
beer|Piwo|Beer|🍺|500 ml
wine|Wino|Wine|🍷|750 ml
oat-milk|Napój owsiany|Oat drink|🥛|1000 ml`,
  household: `
toilet-paper|Papier toaletowy|Toilet paper|🧻|
paper-towels|Ręczniki papierowe|Kitchen roll|🧻|
dish-soap|Płyn do naczyń|Washing-up liquid|🧽|
dishwasher-tablets|Tabletki do zmywarki|Dishwasher tablets|🍽️|
sponges|Gąbki|Sponges|🧽|
washing-liquid|Płyn do prania|Laundry liquid|🧺|
fabric-softener|Płyn do płukania|Fabric softener|🧺|
bin-bags|Worki na śmieci|Bin bags|🗑️|
baking-paper|Papier do pieczenia|Baking paper|📜|
aluminium-foil|Folia aluminiowa|Tin foil|✨|
cat-food|Karma dla kota|Cat food|🐈|
dog-food|Karma dla psa|Dog food|🐕|`,
  hygiene: `
shampoo|Szampon|Shampoo|🧴|
shower-gel|Żel pod prysznic|Shower gel|🚿|
soap|Mydło|Soap|🧼|
toothpaste|Pasta do zębów|Toothpaste|🪥|
deodorant|Dezodorant|Deodorant|🧴|
tissues|Chusteczki|Tissues|🤧|
cotton-pads|Płatki kosmetyczne|Cotton pads|☁️|
pads|Podpaski|Sanitary pads|🌸|`,
};

export const CATALOG: CatalogEntry[] = Object.entries(RAW).flatMap(([section, text]) =>
  text.trim().split('\n').map((line) => {
    const [id, pl, en, emoji, size] = line.split('|');
    const pack = size.match(/^(\d+) (g|ml)$/);
    return {
      id, pl, en, emoji,
      section: section as SectionId,
      sold: size === 'kg' ? 'weight' : 'pcs',
      ...(pack && { pack: { qty: +pack[1], unit: pack[2] as 'g' | 'ml' } }),
    };
  }),
);

export const BY_ID = new Map(CATALOG.map((c) => [c.id, c]));

/** Tiles in "W domu" on a new phone: id → usual amount. */
export const STARTER_TILES: Record<string, number> = {
  butter: 1, milk: 2, cheese: 1, eggs: 1, yogurt: 2, ham: 1,
  bread: 1, water: 6, coffee: 1, pasta: 1, rice: 1,
  'toilet-paper': 1, 'dish-soap': 1,
};
