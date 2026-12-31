import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { publicAsset } from '../config';
import { cartPayable, cartTotal, isLoggedIn, useShop } from '../store/shop';
import { formatMoney } from '../utils/money';

export function CartPage() {
  const navigate = useNavigate();
  const items = useShop((s) => s.items);
  const setQty = useShop((s) => s.setQty);
  const couponCode = useShop((s) => s.couponCode);
  const setCouponCode = useShop((s) => s.setCouponCode);
  const promo = useShop((s) => s.promo);
  const refreshPromotions = useShop((s) => s.refreshPromotions);
  const user = useShop((s) => s.user);
  const [code, setCode] = useState(couponCode);
  const subtotal = cartTotal(items);
  const total = cartPayable(items, promo);

  useEffect(() => {
    refreshPromotions().catch(() => undefined);
  }, [refreshPromotions]);

  function applyCoupon(event: FormEvent) {
    event.preventDefault();
    setCouponCode(code);
    refreshPromotions().catch(() => undefined);
  }

  return (
    <main className="page">
      <div className="page-head">
        <p className="eyebrow">Your bag</p>
        <h1>Cart</h1>
      </div>
      <div className="split">
        <section className="stack">
          {!items.length ? (
            <div className="panel empty-state">
              <h2>Your bag is empty</h2>
              <p className="muted">Browse grocery aisles to add items.</p>
              <Link className="btn" to="/collection/all">Start shopping</Link>
            </div>
          ) : null}
          {items.map((item) => (
            <div className="cart-line card" key={item.lineKey}>
              <img src={item.imageUrl || publicAsset('logo.png')} alt="" />
              <div>
                <strong>{item.title}</strong>
                <div className="pack">{item.unit || '1 pc'}</div>
                <div className="price">{formatMoney(item.unitPrice)}</div>
              </div>
              <div className="qty-controls">
                <button className="btn ghost" type="button" onClick={() => setQty(item.lineKey, item.quantity - 1)}>−</button>
                <strong>{item.quantity}</strong>
                <button className="btn ghost" type="button" onClick={() => setQty(item.lineKey, item.quantity + 1)}>+</button>
              </div>
            </div>
          ))}
        </section>
        <aside className="panel summary">
          <h2>Bill</h2>
          <div className="bill-row"><span>Subtotal</span><span>{formatMoney(subtotal)}</span></div>
          {promo?.discountTotal ? <div className="bill-row"><span>Discount</span><span>−{formatMoney(promo.discountTotal)}</span></div> : null}
          <div className="bill-row total"><strong>To pay</strong><strong className="price">{formatMoney(total)}</strong></div>
          {promo?.couponMessage ? <p className="notice">{promo.couponMessage}</p> : null}
          <form className="form" onSubmit={applyCoupon}>
            <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Coupon code" />
            <button className="btn ghost" type="submit">Apply coupon</button>
          </form>
          <button
            className="btn wide"
            type="button"
            disabled={!items.length}
            onClick={() => navigate(isLoggedIn(user) ? '/checkout' : '/login?next=/checkout')}
          >
            Checkout
          </button>
          <p><Link to="/">Continue shopping</Link></p>
        </aside>
      </div>
    </main>
  );
}
