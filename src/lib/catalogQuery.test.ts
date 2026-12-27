import { PRODUCTS } from '../data/catalog.ts';
import { filterCatalog, parseMenuSearch, readMaxPrice, searchMenu } from './catalogQuery.ts';

describe('filterCatalog', () => {
  it('returns every item when no filter is set', () => {
    expect(filterCatalog(PRODUCTS, {})).toHaveLength(PRODUCTS.length);
  });

  it('keeps only the chosen category', () => {
    const coffee = filterCatalog(PRODUCTS, { category: 'coffee' });
    expect(coffee.length).toBeGreaterThan(0);
    expect(coffee.every((product) => product.category === 'coffee')).toBe(true);
  });

  it('keeps only items that carry the dietary tag', () => {
    const vegan = filterCatalog(PRODUCTS, { dietary: 'vegan' });
    expect(vegan.length).toBeGreaterThan(0);
    expect(vegan.every((product) => product.dietary.includes('vegan'))).toBe(true);
    expect(vegan.some((product) => product.id === 'ikoyi-meat-pie')).toBe(false);
  });

  it('drops items above the price ceiling', () => {
    const cheap = filterCatalog(PRODUCTS, { maxPriceNaira: 2500 });
    expect(cheap.every((product) => product.priceNaira <= 2500)).toBe(true);
    expect(cheap.some((product) => product.id === 'lagos-mocha')).toBe(false);
  });

  it('returns an empty list when the query matches nothing', () => {
    expect(filterCatalog(PRODUCTS, { query: 'unicorn croissant from mars' })).toEqual([]);
  });

  it('hides sold-out items when asked', () => {
    const available = filterCatalog(PRODUCTS, { includeSoldOut: false });
    expect(available.some((product) => product.soldOut)).toBe(false);
    expect(PRODUCTS.some((product) => product.soldOut)).toBe(true);
  });
});

describe('parseMenuSearch', () => {
  it('rejects a category the menu does not use', () => {
    const parsed = parseMenuSearch({ category: 'soup' });
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) {
      expect(parsed.error).toMatch(/category must be one of/);
    }
  });

  it('rejects a dietary tag the menu does not use', () => {
    const parsed = parseMenuSearch({ dietary: 'keto' });
    expect(parsed.ok).toBe(false);
  });

  it('rejects a price that is not a number', () => {
    expect(readMaxPrice('cheap')).toEqual({
      error: 'maxPriceNaira must be a naira amount of 0 or more, such as 3000. It was "cheap".',
    });
  });

  it('accepts a numeric price written as text', () => {
    expect(readMaxPrice('3000')).toEqual({ maxPriceNaira: 3000 });
  });
});

describe('searchMenu', () => {
  it('returns no products for an impossible query', () => {
    const found = searchMenu({ query: 'no-such-pastry-xyz' });
    expect(found).toEqual({ products: [] });
  });

  it('returns an error for an invalid dietary tag', () => {
    const found = searchMenu({ dietary: 'raw' });
    expect(found).toHaveProperty('error');
  });
});
