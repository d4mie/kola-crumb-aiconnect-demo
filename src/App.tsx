import { useEffect, useMemo, useState } from 'react';
import { AiChatPanel, AiSearch, useAiConnect } from '@tensorpass/aiconnect-react';
import { GUARDS, SEARCH_SYSTEM, SYSTEM_PROMPT } from './ai/client.ts';
import { CartDrawer } from './components/CartDrawer.tsx';
import { FaqList } from './components/FaqList.tsx';
import { ProductCard } from './components/ProductCard.tsx';
import { ToolResultCards } from './components/ToolResultCards.tsx';
import { WalletBanner } from './components/WalletBanner.tsx';
import { CATEGORIES, DIETARY_TAGS, PRODUCTS, type Category, type DietaryTag } from './data/catalog.ts';
import { HOURS, STORE } from './data/store.ts';
import { useCart } from './hooks/useCart.ts';
import { filterCatalog } from './lib/catalogQuery.ts';
import { shopTools, TOOL_LABELS } from './lib/shopTools.ts';

const SUGGESTIONS = [
  'A dairy-free coffee under ₦4,000',
  'Something sweet that is not spicy',
  'Do you deliver to Lekki Phase 1?',
  'What time do you close on Sunday?',
];

export function App() {
  const cart = useCart();
  const { openPicker, state } = useAiConnect();
  const [cartOpen, setCartOpen] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Category | 'all'>('all');
  const [dietary, setDietary] = useState<DietaryTag | 'all'>('all');

  const visible = useMemo(
    () => filterCatalog(PRODUCTS, { query, category, dietary, includeSoldOut: true }),
    [query, category, dietary],
  );

  useEffect(() => {
    const id = window.location.hash.replace('#', '');
    if (!id) {
      return;
    }
    document.getElementById(id)?.scrollIntoView();
  }, []);

  return (
    <div className="page">
      <header className="site-header">
        <a className="brand" href="#top">
          <span className="brand-mark" aria-hidden="true" />
          <span>
            <strong>Kola & Crumb</strong>
            <em>Ikoyi · Lagos</em>
          </span>
        </a>
        <nav>
          <a href="#menu">Menu</a>
          <a href="#visit">Visit</a>
          <a href="#faq">FAQ</a>
        </nav>
        <div className="header-actions">
          <button type="button" className="button button-ghost" onClick={() => setPanelOpen(true)}>
            Ask the counter
          </button>
          <button type="button" className="button button-primary" onClick={() => setCartOpen(true)}>
            Cart · {cart.itemCount}
          </button>
        </div>
      </header>

      <main id="top">
        <section className="hero">
          <div>
            <p className="eyebrow">Specialty coffee and pastry</p>
            <h1>Slow coffee, warm pastry, Glover Road.</h1>
            <p className="lede">
              Kola & Crumb roasts for Ikoyi mornings and packs pastry for the ride home. Filter the menu, fill a cart,
              or ask the counter in your own words.
            </p>
            <div className="hero-actions">
              <a className="button button-primary" href="#menu">
                See the menu
              </a>
              <button type="button" className="button button-ghost" onClick={() => setPanelOpen(true)}>
                Ask the counter
              </button>
            </div>
          </div>
          <aside className="hero-card">
            <p className="eyebrow">Today at the shop</p>
            <p>{STORE.address}</p>
            <p>Weekdays 7:00–19:00 · Saturday 8:00–20:00 · Sunday 9:00–17:00</p>
            <p>Delivery across Ikoyi, Banana Island, Victoria Island, Oniru, and Lekki Phase 1.</p>
          </aside>
        </section>

        <WalletBanner />

        <section className="search-panel" aria-labelledby="search-heading">
          <div className="section-heading">
            <p className="eyebrow">Search that answers</p>
            <h2 id="search-heading">Ask the menu a question</h2>
            <p>
              Type a craving, a diet, or a neighbourhood. The answer uses this shop’s own tools, on the AI account you
              connect.
            </p>
          </div>
          <AiSearch
            system={SEARCH_SYSTEM}
            tools={shopTools}
            placeholder="Dairy-free coffee, a pastry for two, delivery to Oniru…"
            suggestions={SUGGESTIONS}
            toolLabels={TOOL_LABELS}
            guards={GUARDS}
            approval={{
              mode: 'ask',
              rules: [{ tool: 'add_to_cart', effect: 'ask' }],
            }}
            renderToolResults={(turn) => <ToolResultCards turn={turn} />}
            credit
          />
        </section>

        <section className="menu" id="menu">
          <div className="section-heading">
            <p className="eyebrow">The board</p>
            <h2>Menu</h2>
          </div>
          <div className="filters">
            <label>
              Search the board
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Oat, zobo, plantain…"
              />
            </label>
            <div className="chip-row" role="group" aria-label="Category">
              <button
                type="button"
                className={category === 'all' ? 'chip chip-on' : 'chip'}
                onClick={() => setCategory('all')}
              >
                All
              </button>
              {CATEGORIES.map((entry) => (
                <button
                  key={entry}
                  type="button"
                  className={category === entry ? 'chip chip-on' : 'chip'}
                  onClick={() => setCategory(category === entry ? 'all' : entry)}
                >
                  {entry}
                </button>
              ))}
            </div>
            <div className="chip-row" role="group" aria-label="Dietary">
              <button
                type="button"
                className={dietary === 'all' ? 'chip chip-on' : 'chip'}
                onClick={() => setDietary('all')}
              >
                Any diet
              </button>
              {DIETARY_TAGS.map((entry) => (
                <button
                  key={entry}
                  type="button"
                  className={dietary === entry ? 'chip chip-on' : 'chip'}
                  onClick={() => setDietary(dietary === entry ? 'all' : entry)}
                >
                  {entry}
                </button>
              ))}
            </div>
          </div>
          {visible.length === 0 ? (
            <p className="empty-note" role="status">
              Nothing on the board matches those filters. Clear a filter or try another word.
            </p>
          ) : (
            <div className="product-grid">
              {visible.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>

        <section className="visit" id="visit">
          <div className="section-heading">
            <p className="eyebrow">Find us</p>
            <h2>Visit and delivery</h2>
          </div>
          <div className="visit-grid">
            <article>
              <h3>The shop</h3>
              <p>{STORE.address}</p>
              <p>{STORE.phone}</p>
              <p>{STORE.pickupNote}</p>
            </article>
            <article>
              <h3>Hours</h3>
              <ul className="hours-list">
                {HOURS.map((entry) => (
                  <li key={entry.day}>
                    <span>{entry.day}</span>
                    <span>
                      {entry.open}–{entry.close}
                    </span>
                  </li>
                ))}
              </ul>
            </article>
            <article>
              <h3>How the AI counter works</h3>
              <p>
                Chat and search run on the AI account you already use. Connect AI Wallet, or sign in with OpenRouter if
                the wallet is not installed. The shop does not keep a provider key, and the model can search this menu,
                check delivery, and add to your cart after you approve the change.
              </p>
              {state.status !== 'connected' ? (
                <button type="button" className="button button-primary" onClick={openPicker}>
                  Connect your AI
                </button>
              ) : (
                <p>Connected with {state.providerName}.</p>
              )}
            </article>
          </div>
        </section>

        <FaqList />
      </main>

      <footer className="site-footer">
        <p>Kola & Crumb · 14 Glover Road, Ikoyi</p>
        <p>AI counter integration by Damilola Ogunnaike</p>
      </footer>

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />

      <AiChatPanel
        system={SYSTEM_PROMPT}
        tools={shopTools}
        title="Counter chat"
        intro="Ask about the menu, a diet, delivery, or your cart. Answers run on your own AI account."
        placeholder="A dairy-free coffee, please"
        suggestions={SUGGESTIONS}
        toolLabels={TOOL_LABELS}
        guards={GUARDS}
        approval={{
          mode: 'ask',
          rules: [{ tool: 'add_to_cart', effect: 'ask' }],
        }}
        renderToolResults={(turn) => <ToolResultCards turn={turn} />}
        open={panelOpen}
        onOpenChange={setPanelOpen}
        hideLauncher
        credit
      />
    </div>
  );
}
