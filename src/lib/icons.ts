import type { Lang, SectionId } from '../types';
import { CATALOG, SECTION_IDS } from './catalog';
import { stem } from './match';
import { norm } from './norm';

/*
 * Every picture the app has: those of the catalog, and more that wait for things the catalog does not know.
 * A picture is an emoji, or the name of a drawing in `components/art.ts`. Phones save it: never rename or remove one.
 */

export interface Picture { icon: string; section: SectionId; pl: string[]; en: string[] }

// picture | Polish names | English names. The first name is read aloud; the others only help to find it.
// A picture the catalog has can be here too: it gets the extra names.
const MORE: Partial<Record<SectionId, string>> = {
  produce: `
yellow-pepper|papryka żółta,żółta papryka|yellow pepper
radish|rzodkiewki,rzodkiewka|radishes
asparagus|szparagi,szparag|asparagus
sprouts|kiełki,rzeżucha|sprouts,cress
🍆|bakłażan,oberżyna|aubergine,eggplant
🌽|kolby kukurydzy|corn on the cob
🍠|bataty,batat,słodkie ziemniaki|sweet potatoes
🌶️|papryczki chili,chili,chilli,jalapeno|chillies,chilli
🥗|sałatka,surówka,mix sałat|salad
🍑|brzoskwinie,nektarynki,morele,nektarynka,morela|peaches,apricots,nectarines
🍒|czereśnie,wiśnie,wiśnia|cherries
🍍|ananas|pineapple
🥭|mango|mango
🥝|kiwi|kiwi
🥥|kokos,wiórki kokosowe|coconut
🍉|arbuz|watermelon
🍈|melon|melon
🌰|kasztany|chestnuts`,
  bakery: `
🥨|precle,precel,paluszki|pretzels
🥯|bajgle,obwarzanki,obwarzanek|bagels
🍰|ciasto,sernik,tort|cake,cheesecake
🧁|babeczki,muffinki|cupcakes,muffins
🥧|tarta,szarlotka,ciasto francuskie|pie,puff pastry
🥞|naleśniki,placuszki|pancakes
🧇|gofry,gofr|waffles`,
  dairy: `
yogurt|jogurt|yoghurt
cream-18|śmietana|cream
cream-30|śmietanka|cream
🧀|ser,gouda,edam,camembert,ser pleśniowy|cheese
spread|pasta kanapkowa,pasta jajeczna,pasta,smalec,serek|sandwich spread,spread
🍮|budyń,kisiel,deser|pudding,dessert`,
  meat: `
chicken-breast|kurczak,pierś|chicken
🐟|śledź|herring
ham|wędlina,wędliny|cold cuts
🍖|żeberka,golonka,mięso|ribs,meat
🦃|indyk,filet z indyka|turkey
🦆|kaczka,gęś|duck,goose
🍔|burgery,hamburgery,kotlety|burgers
🦀|paluszki krabowe,krab,surimi|crab sticks,crab
🦑|kalmary,owoce morza|squid,seafood
🍣|sushi|sushi
🐠|ryba,dorsz,makrela,pstrąg,mintaj,sardynki|fish,cod,mackerel,trout,sardines`,
  frozen: `
🍨|sorbet,lody w pudełku|sorbet
🧊|kostki lodu,lód|ice cubes,ice`,
  dry: `
🥣|płatki,musli,granola|cereal,muesli,granola
spices|przyprawy,przyprawa,papryka mielona,curry,oregano,bazylia,cynamon,kurkuma,majeranek,tymianek,kminek|spices,paprika,oregano,cinnamon
yeast|drożdże|yeast
baking-powder|soda oczyszczona,cukier waniliowy,żelatyna|baking soda,vanilla sugar
breadcrumbs|bułka tarta,panierka|breadcrumbs
🌾|kasza,kasza jaglana,kasza jęczmienna,kuskus,bulgur,otręby|groats,couscous,bulgur
🍲|zupa,barszcz,żurek,rosół,bulion|soup,broth
🥪|kanapka,kanapki|sandwich
🌮|tacos,nachos|tacos,nachos
🌯|kebab,burrito,falafel|kebab,burrito,falafel
ready-meal|danie gotowe,obiad,lunch|ready meal,lunch
🍼|mleko modyfikowane,kaszka,jedzenie dla dziecka|baby formula,baby food`,
  sauces: `
sauce-jar|sos,sos boloński,sos do makaronu,przecier|sauce,pasta sauce
pickles|ogórki kiszone,ogórki konserwowe,korniszony|pickles,gherkins
olives|oliwki,oliwka,kapary|olives,capers
sauerkraut|kapusta kiszona|sauerkraut
chocolate-spread|krem czekoladowy,krem orzechowy,nutella|chocolate spread`,
  sweets: `
🍬|cukierki,krówki,landrynki|sweets,candy
🍭|lizaki,lizak|lollipops
protein-bar|batony,baton,batonik,batoniki|bars,chocolate bar,protein bar
chewing-gum|guma do żucia,gumy,guma|chewing gum,gum
🎂|tort urodzinowy|birthday cake`,
  drinks: `
syrup|syrop,syrop malinowy|syrup,cordial
energy-drink|napój energetyczny,energetyk|energy drink
soda-can|napój gazowany,oranżada,lemoniada,tonik,napój|soda,lemonade,soft drink
🥤|kawa mrożona,bubble tea,shake|iced coffee,milkshake
🍵|matcha,zielona herbata,herbata zielona,yerba mate|matcha,green tea
☕|cappuccino,kakao,kawa zbożowa,kawa rozpuszczalna|cappuccino,cocoa,instant coffee
🍾|szampan,prosecco,wino musujące|champagne,prosecco
🥃|whisky,wódka,rum,likier|whisky,vodka,rum
🍹|drink,koktajl,smoothie|cocktail,smoothie
🍻|radler,piwo bezalkoholowe|radler,alcohol-free beer`,
  household: `
washing-liquid|żel do prania|laundry gel
bin-bags|worki|bags
washing-powder|proszek do prania|washing powder
laundry-capsules|kapsułki do prania,kapsułki|laundry capsules
stain-remover|odplamiacz,wybielacz|stain remover,bleach
toilet-block|kostka do wc,kostka toaletowa,zawieszka do wc|toilet block
air-freshener|odświeżacz powietrza,odświeżacz|air freshener
insect-spray|spray na owady,spray na komary,na komary,na mole|insect spray
rubber-gloves|rękawice gumowe,rękawiczki,rękawice|rubber gloves,gloves
cloths|ściereczki,ścierki,ścierka,mikrofibra|cloths
cling-film|folia spożywcza|cling film
freezer-bags|woreczki na mrożonki,woreczki do lodu,woreczki,woreczki strunowe|freezer bags,zip bags
🧹|miotła,szczotka,zmiotka|broom,brush
🔋|baterie,bateria,akumulatorki|batteries
💡|żarówka,żarówki,lampka|light bulb
🕯️|świeczki,świece,świeca,znicze,znicz|candles
matches|zapałki,zapalniczka,podpałka|matches,lighter
charcoal|węgiel drzewny,brykiet,węgiel|charcoal
soil|ziemia do kwiatów,ziemia,nawóz,nawóz do kwiatów|potting soil,fertiliser
💐|kwiaty,bukiet|flowers
🌵|roślina,kaktus,doniczka|plant
🐹|karma dla chomika,trociny,siano|hamster food
🐦|karma dla ptaków|bird food
cat-litter|żwirek dla kota,żwirek|cat litter
🦴|przysmaki dla psa,gryzaki|dog treats`,
  hygiene: `
toothbrush|szczoteczka do zębów,szczoteczki|toothbrush
mouthwash|płyn do płukania ust|mouthwash
dental-floss|nić dentystyczna|dental floss
body-lotion|balsam do ciała,balsam,mleczko do ciała,krem|body lotion,lotion
hand-cream|krem do rąk|hand cream
sunscreen|krem z filtrem,krem do opalania,filtr|sunscreen
wet-wipes|chusteczki nawilżane,mokre chusteczki|wet wipes,wipes
diapers|pieluchy,pieluszki,pampersy|nappies,diapers
cotton-buds|patyczki do uszu,patyczki|cotton buds
nail-polish|lakier do paznokci,zmywacz do paznokci|nail polish
🛁|płyn do kąpieli,sól do kąpieli|bubble bath
🪒|maszynka do golenia,maszynki do golenia,pianka do golenia,żyletki|razor,razors
💇|lakier do włosów,farba do włosów,odżywka,odżywka do włosów|hairspray,hair dye,conditioner
💄|szminka,pomadka,kosmetyki,tusz do rzęs|lipstick,make-up
💊|leki,tabletki,witaminy,tabletki przeciwbólowe,magnez|medicine,vitamins,painkillers
🩹|plastry,plaster,bandaż|plasters,bandage`,
  other: `
🎁|prezent,papier ozdobny,torebka prezentowa|present,gift
🎈|balony,balon|balloons
🧸|zabawka,zabawki|toy,toys
📓|zeszyt,notes,papier do drukarki|notebook,printer paper
🖊️|długopis,długopisy,ołówek,kredki,mazaki|pen,pens,pencil
📰|gazeta,czasopismo|newspaper,magazine
✂️|nożyczki,taśma klejąca,klej|scissors,tape,glue
🧦|skarpetki,rajstopy|socks,tights
👕|koszulka,ubranie|T-shirt,clothes
👟|buty,pasta do butów,sznurówki|shoes,shoe polish
🍳|patelnia,garnek|frying pan,pot
🔧|narzędzia,śruby|tools
🎄|choinka,ozdoby|Christmas tree,decorations
cigarettes|papierosy|cigarettes
bottle|butelka,płyn|bottle,liquid
jar|słoik|jar
can|puszka,konserwa|tin
box|pudełko,karton|box
bag|torebka,paczka|bag,packet
tub|kubek,opakowanie|tub
spray|spray|spray
tube|tubka,maść,żel|tube,ointment,gel`,
};

const list = (names = '') => names.split(',').filter(Boolean);

const BY_ICON = new Map<string, Picture>();
for (const section of SECTION_IDS) {
  for (const c of CATALOG) if (c.section === section) BY_ICON.set(c.icon, { icon: c.icon, section, pl: [c.pl, ...(c.also ?? [])], en: [c.en] });
  for (const line of (MORE[section] ?? '').trim().split('\n')) {
    const [icon, pl, en] = line.split('|');
    if (!icon) continue;
    const old = BY_ICON.get(icon);
    BY_ICON.set(icon, { icon, section, pl: [...(old?.pl ?? []), ...list(pl)], en: [...(old?.en ?? []), ...list(en)] });
  }
}
export const PICTURES = [...BY_ICON.values()];
export const isPicture = (x: unknown): x is string => typeof x === 'string' && BY_ICON.has(x);
const REAL = new Set(PICTURES.flatMap((x) => x.pl.map(norm)));
/** "Mięso" is a word we have a picture for, so it is not a mistyped "miso". */
export const isRealWord = (name: string): boolean => REAL.has(norm(name));
export const pictureName = (icon: string, lang: Lang): string => BY_ICON.get(icon)?.[lang][0] ?? '';

/** Words that say nothing about the thing. */
const EMPTY = new Set(['do', 'dla', 'na', 'z', 'ze', 'w', 'i', 'a', 'od', 'the', 'of', 'for', 'and', 'with']);
const words = (name: string): string[] => stem(name.replace(/[^\p{L}\p{N}]+/gu, ' ')).split(' ').filter((w) => w && !EMPTY.has(w));
/** "Jogurt bez cukru" is not sugar. */
const said = (name: string): string[] => words(name.toLowerCase().replace(/\s(?:bez|without)\s.*/, ''));

const INDEX = PICTURES.map(({ icon, pl, en }) => ({ icon, pl: pl.map(words), en: en.map(words) }));

const NONE = 9999;
/** Lower is better. Under 1000: the whole name of the picture was typed. Above: only a part of it. */
function score(typed: string[], names: string[][]): number {
  return Math.min(NONE, ...names.map((name) => {
    if (!name.length) return NONE;
    const at = name.map((w) => typed.indexOf(w));
    // what a thing is comes first: "sos pomidorowy" is a sauce; then the name that says more: "krem do rąk" before "krem"
    if (!at.includes(-1)) return Math.min(...at) * 20 - name.length;
    const shared = at.filter((i) => i >= 0);
    if (shared.length) return 1000 + Math.min(...shared) * 20 + name.length;
    const last = typed.at(-1) ?? '';
    return last.length > 2 && name.some((w) => w.startsWith(last)) ? 2000 + name.length : NONE;
  }));
}

function ranked(name: string, lang: Lang): { icon: string; k: number }[] {
  const typed = said(name);
  if (!typed.length) return [];
  const other = lang === 'pl' ? 'en' : 'pl';
  // names of the other language only when ours has none: "pasta" is a spread in Polish
  return INDEX.map((x) => ({ icon: x.icon, k: Math.min(score(typed, x[lang]), score(typed, x[other]) + 500) }))
    .filter((x) => x.k < NONE)
    .sort((a, b) => a.k - b.k);
}

const guesses = new Map<string, string | undefined>();
/** The picture for a name nobody chose one for, or undefined when no word of it is known. */
export function guessPicture(name: string, lang: Lang): string | undefined {
  const key = `${lang} ${name}`;
  if (!guesses.has(key)) {
    const best = ranked(name, lang)[0];
    guesses.set(key, best && best.k < 1000 ? best.icon : undefined);
  }
  return guesses.get(key);
}

/** Good for almost anything, so there is always something to choose from. */
const PLAIN = ['bottle', 'jar', 'box', 'bag', 'can', 'tub', 'spray', 'tube', '🥫', '🎁', '💊', '🍬'];

/** Pictures to choose from for a new thing: those that fit its name, then plain packages. */
export const suggestPictures = (name: string, lang: Lang, limit = 12): string[] =>
  [...new Set([...ranked(name, lang).slice(0, limit - 4).map((x) => x.icon), ...PLAIN])].slice(0, limit);
