import { PRODUCT_BY_ID, type Product } from '../data/catalog.ts';

export const MAX_LINE_QUANTITY = 12;

export interface CartLine {
  productId: string;
  quantity: number;
}

export interface CartSnapshot {
  lines: CartLine[];
  itemCount: number;
  subtotalNaira: number;
}

export type CartChange =
  | { ok: true; cart: CartSnapshot }
  | { ok: false; error: string };

export function emptyCart(): CartSnapshot {
  return { lines: [], itemCount: 0, subtotalNaira: 0 };
}

export function readQuantity(value: unknown): { quantity: number } | { error: string } {
  if (value === undefined || value === null || value === '') {
    return { quantity: 1 };
  }
  const number = typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
  if (typeof number !== 'number' || !Number.isInteger(number)) {
    return { error: `quantity must be a whole number from 1 to ${MAX_LINE_QUANTITY}. It was ${JSON.stringify(value)}.` };
  }
  if (number < 1 || number > MAX_LINE_QUANTITY) {
    return { error: `quantity must be from 1 to ${MAX_LINE_QUANTITY}. It was ${number}.` };
  }
  return { quantity: number };
}

export function summarizeCart(lines: CartLine[]): CartSnapshot {
  let itemCount = 0;
  let subtotalNaira = 0;
  for (const line of lines) {
    const product = PRODUCT_BY_ID.get(line.productId);
    if (!product) {
      continue;
    }
    itemCount += line.quantity;
    subtotalNaira += product.priceNaira * line.quantity;
  }
  return { lines, itemCount, subtotalNaira };
}

export function addCartLine(lines: CartLine[], productId: unknown, quantityValue: unknown): CartChange {
  if (typeof productId !== 'string' || productId.trim() === '') {
    return { ok: false, error: 'productId is required and must be a menu item id, such as oat-flat-white.' };
  }
  const product = PRODUCT_BY_ID.get(productId);
  if (!product) {
    return { ok: false, error: `No menu item has the id ${JSON.stringify(productId)}.` };
  }
  if (product.soldOut) {
    return { ok: false, error: `${product.name} is sold out today.` };
  }
  const quantity = readQuantity(quantityValue);
  if ('error' in quantity) {
    return { ok: false, error: quantity.error };
  }

  const existing = lines.find((line) => line.productId === product.id);
  const nextQuantity = (existing?.quantity ?? 0) + quantity.quantity;
  if (nextQuantity > MAX_LINE_QUANTITY) {
    return {
      ok: false,
      error: `${product.name} is already at the limit of ${MAX_LINE_QUANTITY} in the cart.`,
    };
  }

  const nextLines = existing
    ? lines.map((line) => (line.productId === product.id ? { ...line, quantity: nextQuantity } : line))
    : [...lines, { productId: product.id, quantity: quantity.quantity }];

  return { ok: true, cart: summarizeCart(nextLines) };
}

export function setCartLine(lines: CartLine[], productId: string, quantity: number): CartChange {
  if (quantity === 0) {
    return { ok: true, cart: summarizeCart(lines.filter((line) => line.productId !== productId)) };
  }
  const product = PRODUCT_BY_ID.get(productId);
  if (!product) {
    return { ok: false, error: `No menu item has the id ${JSON.stringify(productId)}.` };
  }
  const parsed = readQuantity(quantity);
  if ('error' in parsed) {
    return { ok: false, error: parsed.error };
  }
  const exists = lines.some((line) => line.productId === productId);
  const nextLines = exists
    ? lines.map((line) => (line.productId === productId ? { ...line, quantity: parsed.quantity } : line))
    : [...lines, { productId, quantity: parsed.quantity }];
  return { ok: true, cart: summarizeCart(nextLines) };
}

export function parseStoredCart(raw: string | null): CartLine[] {
  if (!raw) {
    return [];
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    const lines: CartLine[] = [];
    for (const entry of parsed) {
      if (!entry || typeof entry !== 'object') {
        continue;
      }
      const productId = 'productId' in entry ? entry.productId : undefined;
      const quantity = 'quantity' in entry ? entry.quantity : undefined;
      if (typeof productId !== 'string' || !PRODUCT_BY_ID.has(productId)) {
        continue;
      }
      const read = readQuantity(quantity);
      if ('error' in read) {
        continue;
      }
      lines.push({ productId, quantity: read.quantity });
    }
    return lines;
  } catch {
    return [];
  }
}

export function lineProduct(line: CartLine): Product | undefined {
  return PRODUCT_BY_ID.get(line.productId);
}
