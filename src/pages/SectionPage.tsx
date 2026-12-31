import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { Product } from '../api/types';
import { websiteApi } from '../api/website';
import { ProductCard } from '../components/ProductCard';
import { useShop } from '../store/shop';

function handleFrom(url?: string) {
  if (!url) return '';
  const match = url.match(/collections?\/([^/?#]+)/i) || url.match(/collection\/([^/?#]+)/i);
  if (match?.[1]) return decodeURIComponent(match[1]);
  if (!/^https?:/i.test(url) && !url.includes('/')) return url;
  return '';
}

export function SectionPage() {
  const { id = '' } = useParams();
  const sections = useShop((s) => s.sections);
  const assetBaseUrl = useShop((s) => s.assetBaseUrl);
  const section = sections.find((item) => item.id === id);
  const [products, setProducts] = useState<Product[]>(section?.products || []);
  const [tab, setTab] = useState('All');
  const [error, setError] = useState('');

  useEffect(() => {
    setProducts(section?.products || []);
    setTab('All');
    setError('');
    if (!section) return;
    if (section.products.length) return;
    const handle = handleFrom(section.viewAllUrl) || handleFrom(section.linkUrl) || section.categories[0]?.handle;
    if (!handle) return;
    websiteApi
      .collection(handle, assetBaseUrl)
      .then((data) => setProducts(data.products))
      .catch((err) => setError(err.message || 'Could not load products'));
  }, [assetBaseUrl, section]);

  const tabs = useMemo(() => {
    const extra = new Set<string>();
    products.forEach((item) => {
      if (item.tag) extra.add(item.tag);
      if (item.category) extra.add(item.category);
    });
    section?.categories.forEach((item) => extra.add(item.title));
    return ['All', ...Array.from(extra)];
  }, [products, section]);

  const visible =
    tab === 'All'
      ? products
      : products.filter((item) => [item.tag, item.category].some((value) => (value || '').toLowerCase() === tab.toLowerCase()));

  if (!sections.length) {
    return <main className="page"><p className="notice">Loading section…</p></main>;
  }

  if (!section) {
    return (
      <main className="page">
        <div className="panel empty-state">
          <h2>Section not found</h2>
          <Link className="btn" to="/">Back home</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="page">
      <p className="crumbs"><Link to="/">Home</Link> / {section.title}</p>
      <div className="page-head">
        <p className="eyebrow">Section</p>
        <h1>{section.title}</h1>
        {section.description ? <p className="muted">{section.description}</p> : null}
      </div>

      {section.categories.length ? (
        <div className="cats" style={{ margin: '0 0 12px' }}>
          {section.categories.map((cat) => (
            <Link key={cat.handle} className="cat" to={`/collection/${cat.handle}`}>
              {cat.imageUrl ? <img src={cat.imageUrl} alt="" /> : null}
              {cat.title}
            </Link>
          ))}
        </div>
      ) : null}

      <div className="cats" style={{ margin: '0 0 16px' }}>
        {tabs.map((item) => (
          <button key={item} className={tab === item ? 'cat active' : 'cat'} type="button" onClick={() => setTab(item)}>
            {item}
          </button>
        ))}
      </div>

      <div className="listing-bar">
        <strong>{visible.length} products</strong>
      </div>
      {error ? <p className="error">{error}</p> : null}
      <div className="grid">
        {visible.map((product) => (
          <ProductCard key={product.id || product.slug} product={product} />
        ))}
      </div>
      {!visible.length && !error ? (
        <div className="panel empty-state">
          <h2>No products in this section yet</h2>
          <Link className="btn" to="/">Back home</Link>
        </div>
      ) : null}
    </main>
  );
}
