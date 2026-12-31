import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { websiteApi } from '../api/website';
import type { Product } from '../api/types';
import { ProductCard } from '../components/ProductCard';
import { useShop } from '../store/shop';

export function SearchPage() {
  const [params] = useSearchParams();
  const q = params.get('q') || '';
  const assetBaseUrl = useShop((s) => s.assetBaseUrl);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(Boolean(q));
  const [error, setError] = useState('');

  useEffect(() => {
    if (!q) return;
    setLoading(true);
    setError('');
    websiteApi
      .search(q, assetBaseUrl)
      .then(setProducts)
      .catch((err) => setError(err.message || 'Search failed'))
      .finally(() => setLoading(false));
  }, [assetBaseUrl, q]);

  return (
    <main className="page">
      <p className="crumbs"><Link to="/">Home</Link> / Search</p>
      <div className="page-head">
        <p className="eyebrow">Search</p>
        <h1>Results for “{q}”</h1>
      </div>
      <div className="listing-bar">
        <strong>{loading ? 'Searching…' : `${products.length} products`}</strong>
      </div>
      {error ? <p className="error">{error}</p> : null}
      <div className="grid">
        {products.map((product) => (
          <ProductCard key={product.id || product.slug} product={product} />
        ))}
      </div>
      {!loading && !products.length && !error ? (
        <div className="panel empty-state">
          <h2>No matching grocery items</h2>
          <p className="muted">Try atta, ghee, or a brand name.</p>
          <Link className="btn" to="/collection/all">Browse all products</Link>
        </div>
      ) : null}
    </main>
  );
}
