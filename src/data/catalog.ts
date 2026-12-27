export const CATEGORIES = ['coffee', 'pastry', 'drinks'] as const;
export type Category = (typeof CATEGORIES)[number];

export const DIETARY_TAGS = [
  'vegan',
  'vegetarian',
  'dairy-free',
  'gluten-free',
  'contains-nuts',
  'spicy',
] as const;
export type DietaryTag = (typeof DIETARY_TAGS)[number];

export interface Product {
  id: string;
  name: string;
  description: string;
  category: Category;
  priceNaira: number;
  dietary: DietaryTag[];
  soldOut: boolean;
  accent: string;
}

export const PRODUCTS: Product[] = [
  {
    id: 'ikoyi-espresso',
    name: 'Ikoyi Espresso',
    description: 'A short, chocolatey shot from our house roast. Served as a single or doppio.',
    category: 'coffee',
    priceNaira: 2500,
    dietary: ['vegan', 'vegetarian', 'dairy-free', 'gluten-free'],
    soldOut: false,
    accent: '#3d2418',
  },
  {
    id: 'oat-flat-white',
    name: 'Oat Flat White',
    description: 'Double espresso with steamed oat milk and a thin, glossy top.',
    category: 'coffee',
    priceNaira: 3800,
    dietary: ['vegan', 'vegetarian', 'dairy-free'],
    soldOut: false,
    accent: '#6b4a32',
  },
  {
    id: 'zobo-latte',
    name: 'Zobo Latte',
    description: 'Espresso folded into chilled hibiscus zobo, lightly sweetened with date syrup.',
    category: 'coffee',
    priceNaira: 4200,
    dietary: ['vegetarian'],
    soldOut: false,
    accent: '#9b2f2f',
  },
  {
    id: 'chapman-cold-brew',
    name: 'Chapman Cold Brew',
    description: 'Eighteen-hour cold brew with citrus, cucumber, and a splash of chapman spice.',
    category: 'coffee',
    priceNaira: 4000,
    dietary: ['vegan', 'vegetarian', 'dairy-free', 'gluten-free'],
    soldOut: false,
    accent: '#c45c32',
  },
  {
    id: 'lagos-mocha',
    name: 'Lagos Mocha',
    description: 'Espresso, dark cocoa, and steamed milk, finished with a dusting of cocoa nib.',
    category: 'coffee',
    priceNaira: 4500,
    dietary: ['vegetarian'],
    soldOut: false,
    accent: '#4a2c1a',
  },
  {
    id: 'hibiscus-tonic',
    name: 'Hibiscus Tonic',
    description: 'Sparkling hibiscus, lime, and a pinch of salt. No coffee, served over ice.',
    category: 'drinks',
    priceNaira: 3200,
    dietary: ['vegan', 'vegetarian', 'dairy-free', 'gluten-free'],
    soldOut: false,
    accent: '#b23a48',
  },
  {
    id: 'ginger-kunu',
    name: 'Ginger Kunu',
    description: 'House kunu with fresh ginger and a little honey on request.',
    category: 'drinks',
    priceNaira: 2800,
    dietary: ['vegan', 'vegetarian', 'dairy-free', 'gluten-free'],
    soldOut: false,
    accent: '#c9a15b',
  },
  {
    id: 'ikoyi-meat-pie',
    name: 'Ikoyi Meat Pie',
    description: 'Buttery pastry filled with seasoned minced beef, potato, and carrot.',
    category: 'pastry',
    priceNaira: 2200,
    dietary: [],
    soldOut: false,
    accent: '#b8864a',
  },
  {
    id: 'warm-puff-puff',
    name: 'Warm Puff Puff',
    description: 'Four pieces of golden puff puff, fried to order and dusted with sugar.',
    category: 'pastry',
    priceNaira: 1800,
    dietary: ['vegetarian'],
    soldOut: false,
    accent: '#d4a054',
  },
  {
    id: 'coconut-chin-chin',
    name: 'Coconut Chin Chin',
    description: 'Crunchy chin chin with toasted coconut. Packed for the road.',
    category: 'pastry',
    priceNaira: 2000,
    dietary: ['vegetarian'],
    soldOut: false,
    accent: '#e0c08a',
  },
  {
    id: 'coconut-loaf',
    name: 'Coconut Loaf Slice',
    description: 'A thick slice of coconut loaf with a crackled sugar top.',
    category: 'pastry',
    priceNaira: 3500,
    dietary: ['vegetarian'],
    soldOut: false,
    accent: '#c4a574',
  },
  {
    id: 'plantain-tart',
    name: 'Plantain Tart',
    description: 'Caramelised ripe plantain in a shortcrust shell, served warm.',
    category: 'pastry',
    priceNaira: 3200,
    dietary: ['vegetarian'],
    soldOut: false,
    accent: '#c9842a',
  },
  {
    id: 'agege-toast',
    name: 'Agege Toast',
    description: 'Thick Agege bread, toasted, with cultured butter and wildflower honey.',
    category: 'pastry',
    priceNaira: 2600,
    dietary: ['vegetarian'],
    soldOut: false,
    accent: '#e8d3a8',
  },
  {
    id: 'suya-croissant',
    name: 'Suya Croissant',
    description: 'Laminated croissant filled with chicken suya and a little yaji heat.',
    category: 'pastry',
    priceNaira: 3600,
    dietary: ['spicy'],
    soldOut: false,
    accent: '#a33b24',
  },
  {
    id: 'banana-bread',
    name: 'Banana Bread',
    description: 'Olive-oil banana bread with no dairy. Soft crumb, dark edges.',
    category: 'pastry',
    priceNaira: 3000,
    dietary: ['vegan', 'vegetarian', 'dairy-free'],
    soldOut: false,
    accent: '#8a6232',
  },
  {
    id: 'almond-cookie',
    name: 'Almond Cookie',
    description: 'Flourless almond cookie with a crackled top. Contains nuts.',
    category: 'pastry',
    priceNaira: 2400,
    dietary: ['vegetarian', 'gluten-free', 'contains-nuts'],
    soldOut: true,
    accent: '#a67c52',
  },
];

export const PRODUCT_BY_ID: ReadonlyMap<string, Product> = new Map(
  PRODUCTS.map((product) => [product.id, product]),
);

export function isCategory(value: string): value is Category {
  return (CATEGORIES as readonly string[]).includes(value);
}

export function isDietaryTag(value: string): value is DietaryTag {
  return (DIETARY_TAGS as readonly string[]).includes(value);
}

export function formatNaira(amount: number): string {
  return `₦${amount.toLocaleString('en-NG')}`;
}
