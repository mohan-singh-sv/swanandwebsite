import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { websiteApi } from '../api/website';
import type { WebsiteOrder } from '../api/types';
import { publicAsset } from '../config';
import { useShop } from '../store/shop';
import { formatMoney } from '../utils/money';

export function OrderDetailPage() {
  const { id = '' } = useParams();
  const ready = useShop((s) => s.ready);
  const user = useShop((s) => s.user);
  const assetBaseUrl = useShop((s) => s.assetBaseUrl);
  const [order, setOrder] = useState<WebsiteOrder | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!ready || !user?.token) return;
    websiteApi
      .order(id, user.customerId, user.token, assetBaseUrl)
      .then(setOrder)
      .catch((err) => setError(err.message || 'Order not found'));
  }, [assetBaseUrl, id, ready, user]);

  if (error) {
    return (
      <main className="page">
        <div className="panel empty-state">
          <h2>Order not found</h2>
          <p className="error">{error}</p>
          <Link className="btn" to="/orders">Back to orders</Link>
        </div>
      </main>
    );
  }
  if (!order) return <main className="page"><p className="notice">Loading order…</p></main>;

  const itemCount = order.lines.reduce((sum, line) => sum + line.quantity, 0);

  return (
    <main className="page">
      <p className="crumbs"><Link to="/orders">My orders</Link> / {order.invoiceNo || order.id}</p>
      <div className="page-head">
        <p className="eyebrow">Order details</p>
        <h1>{order.invoiceNo || `Order ${order.id}`}</h1>
        <div className="order-meta">
          <span className="status-pill">{order.status}</span>
          {order.createdAt ? <span className="muted">{order.createdAt}</span> : null}
          {order.paymentMethod ? <span className="muted">{order.paymentMethod}</span> : null}
        </div>
      </div>
      <div className="detail-layout">
        <section className="stack">
          {order.lines.map((line) => (
            <div key={line.lineKey} className="cart-line card">
              <img src={line.imageUrl || publicAsset('logo.png')} alt="" />
              <div>
                <strong>{line.title}</strong>
                <div className="muted">Qty {line.quantity} · {formatMoney(line.unitPrice)} each</div>
              </div>
              <div className="price">{formatMoney(line.unitPrice * line.quantity)}</div>
            </div>
          ))}
        </section>
        <aside className="panel summary">
          <h2>Bill</h2>
          <div className="bill-row"><span>Items</span><span>{itemCount}</span></div>
          <div className="bill-row total"><strong>Total</strong><strong className="price">{formatMoney(order.total)}</strong></div>
          <p><Link to="/orders">Back to orders</Link></p>
        </aside>
      </div>
    </main>
  );
}
