# Kola & Crumb

Kola & Crumb is a customer-facing storefront for a specialty coffee and pastry shop in Ikoyi, Lagos. Visitors can browse a real menu, filter by category and diet, fill a cart, read the shop FAQ, and ask the counter through AI Connect.

The AI features run on each visitor’s own AI account through TensorPass AI Connect (`@tensorpass/aiconnect` and `@tensorpass/aiconnect-react` 0.1.27). The shop does not hold a provider key.

## What the demo does

- Shows a Lagos coffee and pastry menu with prices in naira.
- Filters the board by search words, category, and dietary tag.
- Keeps a cart for pickup or delivery planning. Payment is settled at the shop or with the rider.
- Answers menu, hours, delivery, FAQ, and cart questions with the visitor’s AI.
- Offers a search bar that answers (`AiSearch`) and a counter chat (`AiChatPanel`).
- Handles a visitor who does not yet have AI Wallet: the page explains how to install the wallet or sign in with OpenRouter, and the menu still works without connecting.

## How AI Connect is integrated

The page creates one `AiConnect` client and wraps the app in `AiConnectProvider`. The connect window stylesheet is imported once.

```ts
import { AiConnect } from '@tensorpass/aiconnect';
import { AiConnectProvider } from '@tensorpass/aiconnect-react';
import '@tensorpass/aiconnect-react/styles.css';

const client = new AiConnect({
  siteKey: import.meta.env.VITE_TENSORPASS_SITE_KEY,
  signInCallback: '/callback.html',
});
```

`callback.html` finishes an OpenRouter or TensorPass sign-in and returns the visitor to the shop.

The menu, hours, delivery zones, FAQ, and cart are exposed as an in-memory tool source (`listTools` / `callTool`), the same pattern the AI Connect React quickstart uses before a site has an MCP server:

| Tool | What it does |
| --- | --- |
| `search_menu` | Search by words, category, dietary tag, or maximum price |
| `get_item` | Read one item by id |
| `recommend_items` | Suggest up to three available items |
| `get_store_info` | Hours, address, and delivery neighbourhoods |
| `check_delivery` | Quote a zone, fee, and arrival window |
| `add_to_cart` | Add an item after the visitor approves the change |
| `get_cart` | Read the current cart |
| `search_faq` | Search the shop FAQ |

Invalid tool arguments return a `toolError(...)` result so the model can correct itself. Empty searches return an empty list and a plain message. `add_to_cart` uses AI Connect tool approval in Ask mode.

A site key is optional for local browsing. With a key, TensorPass can offer free answers and Sign in with TensorPass. Create one with:

```bash
npx @tensorpass/aiconnect site-key your-domain.example
```

Put the public key in `.env.local` as `VITE_TENSORPASS_SITE_KEY`. The key works on `localhost`.

## Run locally

```bash
npm install
npm run dev
```

Open [http://127.0.0.1:4173](http://127.0.0.1:4173).

To try the counter with a wallet, install AI Wallet in Chrome, Edge, Brave, Opera, or Firefox and connect an account. Without the wallet, open Connect and sign in with OpenRouter.

```bash
npm test
npm run typecheck
npm run build
```

## Stack

React 19, TypeScript, and Vite, with `@tensorpass/aiconnect` and `@tensorpass/aiconnect-react`.
