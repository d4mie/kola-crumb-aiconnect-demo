import { isToolError } from '@tensorpass/aiconnect';
import { summarizeCart } from './cart.ts';
import { ADD_TO_CART, CHECK_DELIVERY, createShopTools, GET_ITEM, SEARCH_FAQ, SEARCH_MENU } from './shopTools.ts';

function memoryCart() {
  let lines: { productId: string; quantity: number }[] = [];
  return {
    getCart: () => summarizeCart(lines),
    addToCart: (productId: string, quantity = 1) => {
      const next = [...lines];
      const existing = next.find((line) => line.productId === productId);
      if (existing) {
        existing.quantity += quantity;
      } else {
        next.push({ productId, quantity });
      }
      lines = next;
      return { ok: true as const };
    },
  };
}

describe('shop tools', () => {
  it('lists the storefront tools', async () => {
    const tools = createShopTools(memoryCart());
    const names = (await tools.listTools()).map((tool) => tool.name);
    expect(names).toEqual(
      expect.arrayContaining([SEARCH_MENU, GET_ITEM, ADD_TO_CART, CHECK_DELIVERY, SEARCH_FAQ]),
    );
  });

  it('returns an empty match list when nothing fits', async () => {
    const tools = createShopTools(memoryCart());
    const result = await tools.callTool(SEARCH_MENU, { query: 'no-such-pastry-xyz' });
    expect(typeof result).toBe('string');
    expect(isToolError(result as string)).toBe(false);
    expect(JSON.parse(result as string)).toMatchObject({ matches: [] });
  });

  it('returns a tool error for an invalid dietary tag', async () => {
    const tools = createShopTools(memoryCart());
    const result = await tools.callTool(SEARCH_MENU, { dietary: 'keto' });
    expect(isToolError(result as string)).toBe(true);
  });

  it('returns a tool error for a missing item id', async () => {
    const tools = createShopTools(memoryCart());
    const result = await tools.callTool(GET_ITEM, {});
    expect(isToolError(result as string)).toBe(true);
  });

  it('returns a tool error for an unknown item id', async () => {
    const tools = createShopTools(memoryCart());
    const result = await tools.callTool(GET_ITEM, { productId: 'moon-cake' });
    expect(isToolError(result as string)).toBe(true);
  });

  it('returns a tool error when add_to_cart gets a bad quantity', async () => {
    const tools = createShopTools(memoryCart());
    const result = await tools.callTool(ADD_TO_CART, { productId: 'oat-flat-white', quantity: 0 });
    expect(isToolError(result as string)).toBe(true);
  });

  it('adds a valid item to the cart', async () => {
    const cart = memoryCart();
    const tools = createShopTools(cart);
    const result = await tools.callTool(ADD_TO_CART, { productId: 'oat-flat-white', quantity: 2 });
    expect(isToolError(result as string)).toBe(false);
    expect(cart.getCart().itemCount).toBe(2);
  });

  it('returns a tool error for a neighbourhood outside the delivery area', async () => {
    const tools = createShopTools(memoryCart());
    const result = await tools.callTool(CHECK_DELIVERY, { zone: 'Ajah' });
    expect(isToolError(result as string)).toBe(true);
  });

  it('returns a tool error for an unknown tool name', async () => {
    const tools = createShopTools(memoryCart());
    const result = await tools.callTool('invent_item', {});
    expect(isToolError(result as string)).toBe(true);
    expect(result).toMatch(/Unknown tool/);
  });

  it('returns an empty FAQ list when nothing matches', async () => {
    const tools = createShopTools(memoryCart());
    const result = await tools.callTool(SEARCH_FAQ, { query: 'helicopter parking' });
    expect(JSON.parse(result as string)).toMatchObject({ items: [] });
  });
});
