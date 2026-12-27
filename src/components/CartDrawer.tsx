import { formatNaira } from '../data/catalog.ts';
import { useCart } from '../hooks/useCart.ts';
import { lineProduct } from '../lib/cart.ts';
import { clearCart, updateCartLine } from '../state/cartStore.ts';

export function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const cart = useCart();

  if (!open) {
    return null;
  }

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside
        className="cart-drawer"
        role="dialog"
        aria-labelledby="cart-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header>
          <h2 id="cart-title">Your cart</h2>
          <button type="button" className="button button-ghost" onClick={onClose}>
            Close
          </button>
        </header>
        {cart.lines.length === 0 ? (
          <p className="empty-note">The cart is empty. Add a coffee or a pastry from the menu.</p>
        ) : (
          <ul className="cart-lines">
            {cart.lines.map((line) => {
              const product = lineProduct(line);
              if (!product) {
                return null;
              }
              return (
                <li key={line.productId}>
                  <div>
                    <strong>{product.name}</strong>
                    <p>{formatNaira(product.priceNaira)}</p>
                  </div>
                  <div className="qty-controls">
                    <button
                      type="button"
                      aria-label={`Remove one ${product.name}`}
                      onClick={() => updateCartLine(line.productId, line.quantity - 1)}
                    >
                      −
                    </button>
                    <span>{line.quantity}</span>
                    <button
                      type="button"
                      aria-label={`Add one ${product.name}`}
                      onClick={() => updateCartLine(line.productId, line.quantity + 1)}
                    >
                      +
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        <footer>
          <p>
            Subtotal <strong>{formatNaira(cart.subtotalNaira)}</strong>
          </p>
          <p className="fine-print">Payment is settled at the counter or with the rider. This page does not charge a card.</p>
          {cart.lines.length > 0 ? (
            <button type="button" className="button button-ghost" onClick={clearCart}>
              Empty cart
            </button>
          ) : null}
        </footer>
      </aside>
    </div>
  );
}
