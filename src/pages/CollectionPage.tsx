import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { websiteApi } from '../api/website';
import type { Collection, Product } from '../api/types';
import { ProductCard } from '../components/ProductCard';
import { useShop } from '../store/shop';

export function CollectionPage() {
  const { handle = '' } = useParams();
  const assetBaseUrl = useShop((s) => s.assetBaseUrl);
  const [tab, setTab] = useState('All');
  const [collection, setCollection] = useState<Collection | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setError('');
    setLoading(true);
    websiteApi
      .collection(handle, assetBaseUrl)
      .then((data) => {
        setCollection(data.collection);
        setProducts(data.products);
        setTab('All');
      })
      .catch((err) => setError(err.message || 'Could not load this aisle'))
      .finally(() => setLoading(false));
  }, [assetBaseUrl, handle]);

  const tabs = ['All', ...((collection?.tabs || []).filter((item) => item && item !== 'All'))];
  const visible =
    tab === 'All' ? products : products.filter((item) => (item.tag || item.category || '').toLowerCase() === tab.toLowerCase());

  return (
    <main className="page">
      <p className="crumbs"><Link to="/">Home</Link> / {collection?.title || 'Aisle'}</p>
      <div className="page-head">
        <p className="eyebrow">Aisle</p>
        <h1>{collection?.title || 'Collection'}</h1>
        {collection?.description ? <p className="muted">{collection.description}</p> : null}
      </div>
      <div className="cats" style={{ margin: '0 0 16px' }}>
        {tabs.map((item) => (
          <button key={item} className={tab === item ? 'cat active' : 'cat'} type="button" onClick={() => setTab(item)}>
            {item}
          </button>
        ))}
      </div>
      <div className="listing-bar">
        <strong>{loading ? 'Loading products…' : `${visible.length} products`}</strong>
      </div>
      {error ? <p className="error">{error}</p> : null}
      <div className="grid">
        {visible.map((product) => (
          <ProductCard key={product.id || product.slug} product={product} />
        ))}
      </div>
      {!loading && !visible.length && !error ? (
        <div className="panel empty-state">
          <h2>No products here yet</h2>
          <p className="muted">Try another aisle or browse the full store.</p>
          <Link className="btn" to="/collection/all">View all products</Link>
        </div>
      ) : null}
    </main>
  );
}
