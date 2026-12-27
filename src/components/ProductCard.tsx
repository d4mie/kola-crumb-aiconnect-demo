import { formatNaira, type Product } from '../data/catalog.ts';
import { addToCart } from '../state/cartStore.ts';
import { ProductArt } from './ProductArt.tsx';

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="product-card">
      <ProductArt product={product} />
      <div className="product-card-body">
        <div className="product-card-top">
          <h3>{product.name}</h3>
          <p className="price">{formatNaira(product.priceNaira)}</p>
        </div>
        <p>{product.description}</p>
        <ul className="tag-row">
          <li>{product.category}</li>
          {product.dietary.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
          {product.soldOut ? <li className="tag-sold">sold out</li> : null}
        </ul>
        <button
          type="button"
          className="button button-primary"
          disabled={product.soldOut}
          onClick={() => addToCart(product.id, 1)}
        >
          {product.soldOut ? 'Sold out today' : 'Add to cart'}
        </button>
      </div>
    </article>
  );
}
