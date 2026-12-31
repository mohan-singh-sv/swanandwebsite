import { useEffect, useState } from 'react';
import { websiteApi } from '../api/website';
import type { FaqItem } from '../api/types';

export function FaqsPage() {
  const [items, setItems] = useState<FaqItem[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    websiteApi.faqs().then(setItems).catch(() => undefined).finally(() => setLoading(false));
  }, []);
  return (
    <main className="page">
      <div className="page-head">
        <p className="eyebrow">Help</p>
        <h1>FAQs</h1>
        <p className="muted">Answers about ordering, delivery, and your Swanand account.</p>
      </div>
      {loading ? <p className="notice">Loading FAQs…</p> : null}
      {items.map((item) => (
        <details key={item.id} className="card faq">
          <summary><strong>{item.question}</strong></summary>
          <p>{item.answer}</p>
        </details>
      ))}
      {!loading && !items.length ? <div className="panel empty-state"><h2>No FAQs yet</h2></div> : null}
    </main>
  );
}
