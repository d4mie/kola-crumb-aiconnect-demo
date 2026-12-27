import { addCartLine, emptyCart, parseStoredCart, readQuantity, setCartLine } from './cart.ts';

describe('readQuantity', () => {
  it('defaults a missing quantity to 1', () => {
    expect(readQuantity(undefined)).toEqual({ quantity: 1 });
  });

  it('rejects zero, fractions, and amounts above the line limit', () => {
    expect(readQuantity(0)).toHaveProperty('error');
    expect(readQuantity(1.5)).toHaveProperty('error');
    expect(readQuantity(13)).toHaveProperty('error');
    expect(readQuantity('two')).toHaveProperty('error');
  });
});

describe('addCartLine', () => {
  it('adds a known item', () => {
    const result = addCartLine([], 'oat-flat-white', 2);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.cart.itemCount).toBe(2);
      expect(result.cart.subtotalNaira).toBe(7600);
    }
  });

  it('refuses a missing product id', () => {
    expect(addCartLine([], '', 1)).toEqual({
      ok: false,
      error: 'productId is required and must be a menu item id, such as oat-flat-white.',
    });
  });

  it('refuses an unknown product id', () => {
    const result = addCartLine([], 'moon-cake', 1);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toMatch(/No menu item/);
    }
  });

  it('refuses a sold-out item', () => {
    const result = addCartLine([], 'almond-cookie', 1);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toMatch(/sold out/);
    }
  });

  it('refuses a line that would pass the quantity limit', () => {
    const first = addCartLine([], 'warm-puff-puff', 12);
    expect(first.ok).toBe(true);
    if (!first.ok) {
      return;
    }
    const second = addCartLine(first.cart.lines, 'warm-puff-puff', 1);
    expect(second.ok).toBe(false);
  });
});

describe('setCartLine', () => {
  it('removes a line when quantity is 0', () => {
    const added = addCartLine([], 'hibiscus-tonic', 2);
    expect(added.ok).toBe(true);
    if (!added.ok) {
      return;
    }
    const cleared = setCartLine(added.cart.lines, 'hibiscus-tonic', 0);
    expect(cleared.ok).toBe(true);
    if (cleared.ok) {
      expect(cleared.cart).toEqual(emptyCart());
    }
  });
});

describe('parseStoredCart', () => {
  it('returns an empty cart for missing, broken, or invalid stored data', () => {
    expect(parseStoredCart(null)).toEqual([]);
    expect(parseStoredCart('{')).toEqual([]);
    expect(parseStoredCart('{"no":"lines"}')).toEqual([]);
    expect(parseStoredCart(JSON.stringify([{ productId: 'ghost', quantity: 1 }]))).toEqual([]);
    expect(parseStoredCart(JSON.stringify([{ productId: 'oat-flat-white', quantity: 0 }]))).toEqual([]);
  });

  it('keeps a valid stored line', () => {
    expect(parseStoredCart(JSON.stringify([{ productId: 'oat-flat-white', quantity: 2 }]))).toEqual([
      { productId: 'oat-flat-white', quantity: 2 },
    ]);
  });
});
