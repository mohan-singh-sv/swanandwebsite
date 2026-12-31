import { useEffect, useState } from 'react';
import { websiteApi } from '../api/website';
import type { StoreLocation } from '../api/types';
import { useShop } from '../store/shop';

export function LocationsPage() {
  const assetBaseUrl = useShop((s) => s.assetBaseUrl);
  const [items, setItems] = useState<StoreLocation[]>([]);
  useEffect(() => {
    websiteApi.locations(assetBaseUrl).then(setItems).catch(() => undefined);
  }, [assetBaseUrl]);
  return (
    <main className="page">
      <div className="page-head">
        <p className="eyebrow">Visit us</p>
        <h1>Store locations</h1>
      </div>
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
    </main>
  );
}
