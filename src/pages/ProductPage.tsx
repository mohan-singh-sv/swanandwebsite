import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { websiteApi } from '../api/website';
import type { Product } from '../api/types';
import { productPath } from '../components/ProductCard';
import { publicAsset } from '../config';
import { lineForProduct, useShop } from '../store/shop';
import { formatMoney } from '../utils/money';

export function ProductPage() {
  const { slug = '' } = useParams();
  const [params] = useSearchParams();
  const productId = params.get('id') || '';
  const assetBaseUrl = useShop((s) => s.assetBaseUrl);
  const items = useShop((s) => s.items);
  const addProduct = useShop((s) => s.addProduct);
  const setQty = useShop((s) => s.setQty);
  const [product, setProduct] = useState<Product | null>(null);
  const [packs, setPacks] = useState<Product[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    setError('');
    setProduct(null);
    websiteApi
      .product(slug, assetBaseUrl, productId)
      .then((item) => {
        setProduct(item);
      })
      .catch((err) => setError(err.message || 'Product not found'));
    websiteApi
      .collection('all', assetBaseUrl)
      .then((data) => setPacks(data.products.filter((item) => item.slug === slug)))
      .catch(() => setPacks([]));
  }, [assetBaseUrl, productId, slug]);

  if (error) return <main className="page"><p className="error">{error}</p></main>;
  if (!product) return <main className="page">Loading…</main>;

  const line = lineForProduct(items, product);

  return (
    <main className="page product-hero">
      <img src={product.imageUrl || publicAsset('logo.png')} alt={product.title} />
      <div className="panel product-copy">
        <p className="eyebrow">{product.category || product.tag || 'Grocery'}</p>
        <h1>{product.title}</h1>
        {product.unit ? <p className="pack">{product.unit}</p> : null}
        {packs.length > 1 ? (
          <div className="pack-options">
            {packs.map((pack) => (
              <Link
                key={pack.id}
                to={productPath(pack)}
                className={pack.id === product.id ? 'pack-option active' : 'pack-option'}
              >
                <strong>{pack.unit || pack.title}</strong>
                <span>{formatMoney(pack.price)}</span>
              </Link>
            ))}
          </div>
        ) : null}
        <p>{product.description}</p>
        <p>
          <span className="price" style={{ fontSize: 28 }}>{formatMoney(product.price)}</span>
          {product.compareAtPrice && product.compareAtPrice > product.price ? (
            <span className="compare">{formatMoney(product.compareAtPrice)}</span>
          ) : null}
        </p>
        <p className="muted">{product.inStock ? 'In stock' : 'Out of stock'}</p>
        {line ? (
          <div className="stepper product-stepper">
            <button type="button" onClick={() => setQty(line.lineKey, line.quantity - 1)}>−</button>
            <span>{line.quantity}</span>
            <button type="button" onClick={() => setQty(line.lineKey, line.quantity + 1)}>+</button>
          </div>
        ) : (
          <button className="btn" type="button" onClick={() => addProduct(product)} disabled={!product.inStock}>
            Add to cart
          </button>
        )}
      </div>
    </main>
  );
}
