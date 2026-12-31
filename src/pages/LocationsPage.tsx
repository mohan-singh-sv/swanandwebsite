import { useEffect, useState } from 'react';
import { websiteApi } from '../api/website';
import type { StoreLocation } from '../api/types';
import { useShop } from '../store/shop';

export function LocationsPage() {
  const assetBaseUrl = useShop((s) => s.assetBaseUrl);
  const [items, setItems] = useState<StoreLocation[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    websiteApi.locations(assetBaseUrl).then(setItems).catch(() => undefined).finally(() => setLoading(false));
  }, [assetBaseUrl]);
  return (
    <main className="page">
      <div className="page-head">
        <p className="eyebrow">Visit us</p>
        <h1>Store locations</h1>
      </div>
      {loading ? <p className="notice">Loading stores…</p> : null}
      <div className="grid">
      {items.map((item) => (
        <article key={item.id} className="card location-card">
          {item.imageUrl ? <img src={item.imageUrl} alt="" /> : null}
          <h3>{item.name}</h3>
          <p>{item.address}</p>
          {item.phone ? <p>{item.phone}</p> : null}
          {item.mapUrl ? <a href={item.mapUrl} target="_blank" rel="noreferrer">Map</a> : null}
        </article>
      ))}
      </div>
      {!loading && !items.length ? <div className="panel empty-state"><h2>No store locations yet</h2></div> : null}
    </main>
  );
}
