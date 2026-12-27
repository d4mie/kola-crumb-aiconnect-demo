import { addCartLine, parseStoredCart, setCartLine, summarizeCart, type CartLine, type CartSnapshot } from '../lib/cart.ts';

const STORAGE_KEY = 'kola-crumb-cart';

type Listener = () => void;

let lines: CartLine[] = loadLines();
let snapshot: CartSnapshot = summarizeCart(lines);
const listeners = new Set<Listener>();

function loadLines(): CartLine[] {
  if (typeof localStorage === 'undefined') {
    return [];
  }
  return parseStoredCart(localStorage.getItem(STORAGE_KEY));
}

function persist(): void {
  if (typeof localStorage === 'undefined') {
    return;
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
}

function emit(): void {
  snapshot = summarizeCart(lines);
  persist();
  for (const listener of listeners) {
    listener();
  }
}

export function getCart(): CartSnapshot {
  return snapshot;
}

export function subscribeCart(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function addToCart(productId: string, quantity = 1): { ok: true } | { ok: false; error: string } {
  const result = addCartLine(lines, productId, quantity);
  if (!result.ok) {
    return result;
  }
  lines = result.cart.lines;
  emit();
  return { ok: true };
}

export function updateCartLine(productId: string, quantity: number): { ok: true } | { ok: false; error: string } {
  const result = setCartLine(lines, productId, quantity);
  if (!result.ok) {
    return result;
  }
  lines = result.cart.lines;
  emit();
  return { ok: true };
}

export function clearCart(): void {
  lines = [];
  emit();
}

export function resetCartForTests(next: CartLine[] = []): void {
  lines = next;
  snapshot = summarizeCart(lines);
}
