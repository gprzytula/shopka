export type SectionId =
  | 'produce' | 'bakery' | 'dairy' | 'meat' | 'frozen' | 'dry' | 'sauces'
  | 'sweets' | 'drinks' | 'household' | 'hygiene' | 'other' | 'asian';
export type PlaceId = 'fridge' | 'cupboard' | 'freezer' | 'wardrobe' | 'asian' | 'dishwasher' | 'coffee' | 'laundry' | 'clean' | 'care';

/** Sold by the piece (or pack), or by weight. */
export type Sold = 'pcs' | 'weight';

export interface Product {
  /** catalog id, or `x-` + slug of the typed name */
  id: string;
  /** set for our own products; catalog ones take the name from the catalog */
  name?: string;
  /** a picture chosen by hand; without one it follows from the catalog or the name */
  icon?: string;
  section: SectionId;
  sold: Sold;
  /** size of one piece, so "mleko 2 l" is two of them */
  pack?: { qty: number; unit: 'g' | 'ml' };
  /** set = has a tile in "W domu"; qty in pieces or grams */
  usual?: { qty: number; place: PlaceId };
}

export interface Item {
  productId: string;
  /** pieces, or grams for a product sold by weight */
  qty: number;
  note?: string;
  done: boolean;
}

export interface Trip {
  date: string;
  items: { productId: string; qty: number }[];
}

export type Lang = 'pl' | 'en';
export type TextSize = 'normal' | 'large';
export type Theme = 'auto' | 'light' | 'dark';

export interface State {
  v: 1;
  /** version of the starter tiles this phone already got */
  starter: number;
  products: Record<string, Product>;
  items: Item[];
  sections: SectionId[];
  trips: Trip[];
  lang: Lang;
  theme: Theme;
  text: TextSize;
  /** day of the last backup file */
  backup?: string;
  /** no reminder about the backup before this day */
  snooze?: string;
}
