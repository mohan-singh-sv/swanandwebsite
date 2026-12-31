import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { websiteApi } from '../api/website';
import type { WebsiteOrder } from '../api/types';
import { isLoggedIn, useShop } from '../store/shop';
import { formatMoney } from '../utils/money';

export function OrdersPage() {
  const navigate = useNavigate();
  const ready = useShop((s) => s.ready);
  const user = useShop((s) => s.user);
  const logout = useShop((s) => s.logout);
  const assetBaseUrl = useShop((s) => s.assetBaseUrl);
  const [orders, setOrders] = useState<WebsiteOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!ready) return;
    if (!isLoggedIn(user)) {
      navigate('/login?next=/orders');
      return;
    }
    setLoading(true);
    websiteApi
      .orders(user!.customerId, user!.token, assetBaseUrl)
      .then(setOrders)
      .catch((err) => setError(err.message || 'Could not load orders'))
      .finally(() => setLoading(false));
  }, [assetBaseUrl, navigate, ready, user]);

  return (
    <main className="page">
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div className="page-head">
          <p className="eyebrow">Account</p>
          <h1>My orders</h1>
          <p className="muted">{user?.name ? `${user.name}'s recent grocery orders` : 'Your recent grocery orders'}</p>
        </div>
        <button className="btn ghost" type="button" onClick={() => { logout(); navigate('/'); }}>Log out</button>
      </div>
      {error ? <p className="error">{error}</p> : null}
      {loading ? <p className="notice">Loading orders…</p> : null}
      {orders.map((order) => (
        <Link key={order.id} className="card order-card" to={`/orders/${order.id}`}>
          <div>
            <strong>{order.invoiceNo || `Order ${order.id}`}</strong>
            <div className="order-meta">
              <span className="status-pill">{order.status}</span>
              <span className="muted">{order.lines.length} {order.lines.length === 1 ? 'item' : 'items'}</span>
              {order.createdAt ? <span className="muted">{order.createdAt}</span> : null}
            </div>
          </div>
          <div className="price">{formatMoney(order.total)}</div>
        </Link>
      ))}
      {!loading && !orders.length && !error ? (
        <div className="panel empty-state">
          <h2>No orders yet</h2>
          <p className="muted">Your placed orders will show up here.</p>
          <Link className="btn" to="/collection/all">Start shopping</Link>
        </div>
      ) : null}
    </main>
  );
}
