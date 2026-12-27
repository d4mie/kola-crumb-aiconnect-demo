import { useSyncExternalStore } from 'react';
import { getCart, subscribeCart } from '../state/cartStore.ts';

export function useCart() {
  return useSyncExternalStore(subscribeCart, getCart, getCart);
}
