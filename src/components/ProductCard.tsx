import { Link } from 'react-router-dom';
import type { Product } from '../api/types';
import { publicAsset } from '../config';
import { lineForProduct, useShop } from '../store/shop';
import { formatMoney } from '../utils/money';

export function productPath(product: Pick<Product, 'slug' | 'id'>) {
  const path = `/product/${encodeURIComponent(product.slug)}`;
  return product.id ? `${path}?id=${encodeURIComponent(product.id)}` : path;
}

export function ProductCard({ product }: { product: Product }) {
  const items = useShop((s) => s.items);
  const addProduct = useShop((s) => s.addProduct);
  const setQty = useShop((s) => s.setQty);
  const line = lineForProduct(items, product);
  const off =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round((1 - product.price / product.compareAtPrice) * 100)
      : 0;

  return (
    <article className="product">
      <Link to={productPath(product)} className="product-link">
        <div className="product-media">
          <img src={product.imageUrl || publicAsset('logo.png')} alt={product.title} />
          {off ? <span className="badge product-off">-{off}%</span> : null}
        </div>
        <h3>{product.title}</h3>
        <div className="pack">{product.unit || '1 pc'}</div>
        <div className="product-price">
          <span className="price">{formatMoney(product.price)}</span>
          {product.compareAtPrice && product.compareAtPrice > product.price ? (
            <span className="compare">{formatMoney(product.compareAtPrice)}</span>
          ) : null}
        </div>
      </Link>
      {line ? (
        <div className="stepper">
          <button type="button" aria-label={`Remove one ${product.title}`} onClick={() => setQty(line.lineKey, line.quantity - 1)}>
            −
          </button>
          <span>{line.quantity}</span>
          <button type="button" aria-label={`Add one ${product.title}`} onClick={() => setQty(line.lineKey, line.quantity + 1)}>
            +
          </button>
        </div>
      ) : (
        <button type="button" className="add-btn" onClick={() => addProduct(product)} disabled={!product.inStock}>
          Add
        </button>
      )}
    </article>
  );
}
