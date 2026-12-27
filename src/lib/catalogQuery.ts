import {
  isCategory,
  isDietaryTag,
  PRODUCTS,
  type Category,
  type DietaryTag,
  type Product,
} from '../data/catalog.ts';

export interface CatalogFilters {
  query?: string;
  category?: Category | 'all';
  dietary?: DietaryTag | 'all';
  maxPriceNaira?: number;
  includeSoldOut?: boolean;
}

export function matchesQuery(product: Product, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (needle.length === 0) {
    return true;
  }
  const haystack = `${product.name} ${product.description} ${product.category} ${product.dietary.join(' ')}`.toLowerCase();
  return haystack.includes(needle);
}

export function filterCatalog(products: Product[], filters: CatalogFilters): Product[] {
  const category = filters.category && filters.category !== 'all' ? filters.category : null;
  const dietary = filters.dietary && filters.dietary !== 'all' ? filters.dietary : null;
  const query = filters.query ?? '';
  const maxPrice = filters.maxPriceNaira;
  const includeSoldOut = filters.includeSoldOut ?? true;

  return products.filter((product) => {
    if (!includeSoldOut && product.soldOut) {
      return false;
    }
    if (category && product.category !== category) {
      return false;
    }
    if (dietary && !product.dietary.includes(dietary)) {
      return false;
    }
    if (typeof maxPrice === 'number' && product.priceNaira > maxPrice) {
      return false;
    }
    if (!matchesQuery(product, query)) {
      return false;
    }
    return true;
  });
}

export type ParsedSearch =
  | {
      ok: true;
      filters: CatalogFilters;
    }
  | { ok: false; error: string };

function readOptionalString(value: unknown, field: string): { value: string | undefined } | { error: string } {
  if (value === undefined || value === null || value === '') {
    return { value: undefined };
  }
  if (typeof value !== 'string') {
    return { error: `${field} must be text, or left out. It was ${JSON.stringify(value)}.` };
  }
  return { value };
}

export function readMaxPrice(value: unknown): { maxPriceNaira: number | undefined } | { error: string } {
  if (value === undefined || value === null || value === '') {
    return { maxPriceNaira: undefined };
  }
  const number = typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
  if (typeof number === 'number' && Number.isFinite(number) && number >= 0) {
    return { maxPriceNaira: number };
  }
  return { error: `maxPriceNaira must be a naira amount of 0 or more, such as 3000. It was ${JSON.stringify(value)}.` };
}

export function parseMenuSearch(args: Record<string, unknown>): ParsedSearch {
  const query = readOptionalString(args.query, 'query');
  if ('error' in query) {
    return { ok: false, error: query.error };
  }

  const categoryRaw = readOptionalString(args.category, 'category');
  if ('error' in categoryRaw) {
    return { ok: false, error: categoryRaw.error };
  }
  if (categoryRaw.value && !isCategory(categoryRaw.value)) {
    return {
      ok: false,
      error: `category must be one of coffee, pastry, or drinks. It was ${JSON.stringify(categoryRaw.value)}.`,
    };
  }

  const dietaryRaw = readOptionalString(args.dietary, 'dietary');
  if ('error' in dietaryRaw) {
    return { ok: false, error: dietaryRaw.error };
  }
  if (dietaryRaw.value && !isDietaryTag(dietaryRaw.value)) {
    return {
      ok: false,
      error: `dietary must be one of vegan, vegetarian, dairy-free, gluten-free, contains-nuts, or spicy. It was ${JSON.stringify(dietaryRaw.value)}.`,
    };
  }

  const price = readMaxPrice(args.maxPriceNaira);
  if ('error' in price) {
    return { ok: false, error: price.error };
  }

  return {
    ok: true,
    filters: {
      query: query.value,
      category: categoryRaw.value as Category | undefined,
      dietary: dietaryRaw.value as DietaryTag | undefined,
      maxPriceNaira: price.maxPriceNaira,
      includeSoldOut: false,
    },
  };
}

export function searchMenu(args: Record<string, unknown>): { products: Product[] } | { error: string } {
  const parsed = parseMenuSearch(args);
  if (!parsed.ok) {
    return { error: parsed.error };
  }
  return { products: filterCatalog(PRODUCTS, parsed.filters) };
}
