import { toolError } from '@tensorpass/aiconnect';
import type { ToolDefinition, ToolSource } from '@tensorpass/aiconnect';
import { CATEGORIES, DIETARY_TAGS, formatNaira, PRODUCT_BY_ID, PRODUCTS } from '../data/catalog.ts';
import { DELIVERY_ZONES, FAQ, HOURS, STORE } from '../data/store.ts';
import { searchMenu } from './catalogQuery.ts';
import { addCartLine, type CartLine, type CartSnapshot } from './cart.ts';
import { deliveryQuote, findDeliveryZone } from './delivery.ts';
import { addToCart, getCart } from '../state/cartStore.ts';

export const SEARCH_MENU = 'search_menu';
export const GET_ITEM = 'get_item';
export const RECOMMEND_ITEMS = 'recommend_items';
export const GET_STORE_INFO = 'get_store_info';
export const CHECK_DELIVERY = 'check_delivery';
export const ADD_TO_CART = 'add_to_cart';
export const GET_CART = 'get_cart';
export const SEARCH_FAQ = 'search_faq';

export const TOOL_LABELS: Record<string, string> = {
  [SEARCH_MENU]: 'Searching the menu',
  [GET_ITEM]: 'Reading a menu item',
  [RECOMMEND_ITEMS]: 'Choosing a recommendation',
  [GET_STORE_INFO]: 'Checking hours and the shop',
  [CHECK_DELIVERY]: 'Checking a delivery zone',
  [ADD_TO_CART]: 'Adding to the cart',
  [GET_CART]: 'Reading the cart',
  [SEARCH_FAQ]: 'Reading the shop FAQ',
};

const DEFINITIONS: ToolDefinition[] = [
  {
    name: SEARCH_MENU,
    title: 'Search the menu',
    description:
      'Find items on the Kola & Crumb menu by words, category, dietary tag, or a maximum price in naira. Sold-out items are left out. With no arguments it lists the available menu.',
    annotations: { readOnlyHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Words from a name or description, such as oat, zobo, or plantain.' },
        category: { type: 'string', enum: [...CATEGORIES], description: 'coffee, pastry, or drinks.' },
        dietary: { type: 'string', enum: [...DIETARY_TAGS], description: 'A dietary tag the item must carry.' },
        maxPriceNaira: { type: 'number', description: 'The highest price in naira, such as 3000.' },
      },
    },
  },
  {
    name: GET_ITEM,
    title: 'Get a menu item',
    description: 'Read one menu item by its id, including price, dietary tags, and whether it is sold out.',
    annotations: { readOnlyHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        productId: { type: 'string', description: 'The item id, such as oat-flat-white.' },
      },
      required: ['productId'],
    },
  },
  {
    name: RECOMMEND_ITEMS,
    title: 'Recommend items',
    description:
      'Recommend up to three available items for a mood or need, such as dairy-free, something sweet, or a cold drink under 3500 naira.',
    annotations: { readOnlyHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        need: { type: 'string', description: 'What the visitor wants, in a few words.' },
        dietary: { type: 'string', enum: [...DIETARY_TAGS] },
        maxPriceNaira: { type: 'number' },
      },
      required: ['need'],
    },
  },
  {
    name: GET_STORE_INFO,
    title: 'Get store information',
    description: 'Read the shop address, phone, opening hours, and the neighbourhoods that receive delivery.',
    annotations: { readOnlyHint: true },
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: CHECK_DELIVERY,
    title: 'Check delivery',
    description: 'Check whether a Lagos neighbourhood is in the delivery area, and quote the fee and arrival window.',
    annotations: { readOnlyHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        zone: { type: 'string', description: 'Neighbourhood name, such as Ikoyi or Lekki Phase 1.' },
        subtotalNaira: { type: 'number', description: 'Cart subtotal in naira, used for free-delivery thresholds.' },
      },
      required: ['zone'],
    },
  },
  {
    name: ADD_TO_CART,
    title: 'Add to cart',
    description:
      'Add a menu item to the visitor cart. Only call this when the visitor asked to add that item. Quantity defaults to 1.',
    inputSchema: {
      type: 'object',
      properties: {
        productId: { type: 'string', description: 'The item id, such as warm-puff-puff.' },
        quantity: { type: 'number', description: 'Whole number from 1 to 12. Defaults to 1.' },
      },
      required: ['productId'],
    },
  },
  {
    name: GET_CART,
    title: 'Read the cart',
    description: 'Read the current cart lines, item count, and subtotal in naira.',
    annotations: { readOnlyHint: true },
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: SEARCH_FAQ,
    title: 'Search the FAQ',
    description: 'Search the shop FAQ for hours, delivery, dairy-free milk, allergens, payment, or how the AI counter works.',
    annotations: { readOnlyHint: true },
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Words from the visitor question.' },
      },
    },
  },
];

export interface ShopToolDeps {
  getCart: () => CartSnapshot;
  addToCart: (productId: string, quantity?: number) => { ok: true } | { ok: false; error: string };
}

const liveDeps: ShopToolDeps = {
  getCart,
  addToCart,
};

function publicItem(productId: string) {
  const product = PRODUCT_BY_ID.get(productId);
  if (!product) {
    return null;
  }
  return {
    id: product.id,
    name: product.name,
    description: product.description,
    category: product.category,
    priceNaira: product.priceNaira,
    price: formatNaira(product.priceNaira),
    dietary: product.dietary,
    soldOut: product.soldOut,
  };
}

function cartPayload(cart: CartSnapshot) {
  return {
    itemCount: cart.itemCount,
    subtotalNaira: cart.subtotalNaira,
    subtotal: formatNaira(cart.subtotalNaira),
    lines: cart.lines.map((line) => {
      const item = publicItem(line.productId);
      return {
        productId: line.productId,
        name: item?.name ?? line.productId,
        quantity: line.quantity,
        lineTotalNaira: (item?.priceNaira ?? 0) * line.quantity,
      };
    }),
  };
}

function readNeed(value: unknown): { need: string } | { error: string } {
  if (typeof value !== 'string' || value.trim() === '') {
    return { error: 'need is required and must describe what the visitor wants, such as dairy-free or something sweet.' };
  }
  return { need: value.trim() };
}

export function recommendItems(args: Record<string, unknown>): { items: ReturnType<typeof publicItem>[] } | { error: string } {
  const need = readNeed(args.need);
  if ('error' in need) {
    return need;
  }
  const search = searchMenu({
    query: need.need,
    dietary: args.dietary,
    maxPriceNaira: args.maxPriceNaira,
  });
  if ('error' in search) {
    return search;
  }
  let matches = search.products;
  if (matches.length === 0) {
    const fallback = searchMenu({
      dietary: args.dietary,
      maxPriceNaira: args.maxPriceNaira,
    });
    if ('error' in fallback) {
      return fallback;
    }
    matches = fallback.products;
  }
  return { items: matches.slice(0, 3).map((product) => publicItem(product.id)) };
}

export function searchFaq(args: Record<string, unknown>): { items: typeof FAQ } | { error: string } {
  if (args.query !== undefined && args.query !== null && typeof args.query !== 'string') {
    return { error: `query must be text, or left out. It was ${JSON.stringify(args.query)}.` };
  }
  const query = typeof args.query === 'string' ? args.query.trim().toLowerCase() : '';
  if (query.length === 0) {
    return { items: FAQ };
  }
  const items = FAQ.filter((entry) => `${entry.question} ${entry.answer}`.toLowerCase().includes(query));
  return { items };
}

export function createShopTools(deps: ShopToolDeps = liveDeps): ToolSource {
  return {
    listTools: async () => DEFINITIONS,
    async callTool(name, args) {
      if (name === SEARCH_MENU) {
        const found = searchMenu(args);
        if ('error' in found) {
          return toolError(found.error);
        }
        if (found.products.length === 0) {
          return JSON.stringify({
            matches: [],
            message: 'No available menu item matches those filters.',
          });
        }
        return JSON.stringify({
          matches: found.products.map((product) => publicItem(product.id)),
        });
      }

      if (name === GET_ITEM) {
        if (typeof args.productId !== 'string' || args.productId.trim() === '') {
          return toolError('productId is required and must be a menu item id, such as zobo-latte.');
        }
        const item = publicItem(args.productId);
        if (!item) {
          return toolError(`No menu item has the id ${JSON.stringify(args.productId)}.`);
        }
        return JSON.stringify(item);
      }

      if (name === RECOMMEND_ITEMS) {
        const recommended = recommendItems(args);
        if ('error' in recommended) {
          return toolError(recommended.error);
        }
        if (recommended.items.length === 0) {
          return JSON.stringify({
            items: [],
            message: 'No available item fits that request.',
          });
        }
        return JSON.stringify(recommended);
      }

      if (name === GET_STORE_INFO) {
        return JSON.stringify({
          store: STORE,
          hours: HOURS,
          deliveryZones: DELIVERY_ZONES.map((zone) => zone.name),
        });
      }

      if (name === CHECK_DELIVERY) {
        const zone = findDeliveryZone(args.zone);
        if ('error' in zone) {
          return toolError(zone.error);
        }
        let subtotal = deps.getCart().subtotalNaira;
        if (args.subtotalNaira !== undefined && args.subtotalNaira !== null && args.subtotalNaira !== '') {
          const number =
            typeof args.subtotalNaira === 'string' && args.subtotalNaira.trim() !== ''
              ? Number(args.subtotalNaira)
              : args.subtotalNaira;
          if (typeof number !== 'number' || !Number.isFinite(number) || number < 0) {
            return toolError(
              `subtotalNaira must be a naira amount of 0 or more. It was ${JSON.stringify(args.subtotalNaira)}.`,
            );
          }
          subtotal = number;
        }
        return JSON.stringify(deliveryQuote(zone.zone, subtotal));
      }

      if (name === ADD_TO_CART) {
        const preview = addCartLine(deps.getCart().lines, args.productId, args.quantity);
        if (!preview.ok) {
          return toolError(preview.error);
        }
        const productId = String(args.productId);
        const quantity = preview.cart.lines.find((line) => line.productId === productId)?.quantity;
        const previous = deps.getCart().lines.find((line: CartLine) => line.productId === productId)?.quantity ?? 0;
        const added = (quantity ?? 0) - previous;
        const result = deps.addToCart(productId, added > 0 ? added : 1);
        if (!result.ok) {
          return toolError(result.error);
        }
        return JSON.stringify({
          added: publicItem(productId),
          cart: cartPayload(deps.getCart()),
        });
      }

      if (name === GET_CART) {
        return JSON.stringify(cartPayload(deps.getCart()));
      }

      if (name === SEARCH_FAQ) {
        const found = searchFaq(args);
        if ('error' in found) {
          return toolError(found.error);
        }
        if (found.items.length === 0) {
          return JSON.stringify({
            items: [],
            message: 'No FAQ entry matches those words.',
          });
        }
        return JSON.stringify({ items: found.items });
      }

      return toolError(`Unknown tool ${name}.`);
    },
  };
}

export const shopTools = createShopTools();

export const MENU_COUNT = PRODUCTS.length;
