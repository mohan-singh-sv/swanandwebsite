import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { websiteApi } from '../api/website';
import type { CheckoutField, DeliveryArea, PaymentMethodOption } from '../api/types';
import { env, publicAsset } from '../config';
import { cartPayable, cartTotal, isLoggedIn, useShop } from '../store/shop';
import { formatMoney } from '../utils/money';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

function paymentHint(method: PaymentMethodOption) {
  const hay = `${method.id} ${method.label}`.toLowerCase();
  if (method.kind === 'cod' || hay.includes('cod')) return 'Pay in cash when the order arrives';
  if (method.kind === 'razorpay' || hay.includes('razor')) return 'Cards, UPI, and wallets';
  if (hay.includes('apple')) return 'Pay with Apple Pay';
  if (hay.includes('knet')) return 'Pay with KNET';
  if (hay.includes('card')) return 'Pay with a debit or credit card';
  return `Pay with ${method.label}`;
}

function areaKey(area: DeliveryArea) {
  return `${area.region}:${area.name}`;
}

export function CheckoutPage() {
  const navigate = useNavigate();
  const ready = useShop((s) => s.ready);
  const user = useShop((s) => s.user);
  const items = useShop((s) => s.items);
  const promo = useShop((s) => s.promo);
  const placeOrder = useShop((s) => s.placeOrder);
  const refreshPromotions = useShop((s) => s.refreshPromotions);
  const [address, setAddress] = useState(user?.address || '');
  const [payment, setPayment] = useState('cod');
  const [methods, setMethods] = useState<PaymentMethodOption[]>([]);
  const [deliveryAreas, setDeliveryAreas] = useState<DeliveryArea[]>([]);
  const [selectedAreaKey, setSelectedAreaKey] = useState('');
  const [currency, setCurrency] = useState('INR');
  const [fields, setFields] = useState<CheckoutField[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const minimumOrderAmount = 300;
  const subtotal = cartTotal(items);
  const discountedSubtotal = cartPayable(items, promo);
  const selectedArea = deliveryAreas.find((area) => areaKey(area) === selectedAreaKey);
  const deliveryCharge = selectedArea?.charge || 0;
  const total = discountedSubtotal + deliveryCharge;
  const meetsMinimumOrder = discountedSubtotal >= minimumOrderAmount;
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    if (!ready) return;
    if (!isLoggedIn(user)) navigate('/login?next=/checkout');
  }, [navigate, ready, user]);

  useEffect(() => {
    refreshPromotions().catch(() => undefined);
    websiteApi
      .settings()
      .then((settings) => {
        const next = settings.paymentMethods.length ? settings.paymentMethods : [{ id: 'cod', label: 'Cash on Delivery', kind: 'cod' as const }];
        setMethods(next);
        setPayment((current) => (next.some((method) => method.id === current) ? current : next[0].id));
        setDeliveryAreas(settings.deliveryAreas);
        setSelectedAreaKey((current) => current || (settings.deliveryAreas[0] ? areaKey(settings.deliveryAreas[0]) : ''));
        setCurrency(settings.currency || 'INR');
      })
      .catch(() => undefined);
    websiteApi.checkoutFields().then(setFields).catch(() => undefined);
  }, [refreshPromotions]);

  async function submit(event: FormEvent, paymentId?: string) {
    event.preventDefault();
    if (!items.length) {
      setError('Your cart is empty');
      return;
    }
    if (!address.trim()) {
      setError('Enter a delivery address');
      return;
    }
    if (!meetsMinimumOrder) {
      setError(`Orders must be at least ${formatMoney(minimumOrderAmount, currency)} before delivery.`);
      return;
    }
    if (deliveryAreas.length && !selectedArea) {
      setError('Select a delivery area');
      return;
    }
    const missing = fields.find((field) => field.required && !answers[field.fieldKey]?.trim());
    if (missing) {
      setError(`Enter ${missing.name}`);
      return;
    }
    setBusy(true);
    setError('');
    try {
      const id = await placeOrder({
        address,
        deliveryArea: selectedArea?.name,
        payment,
        paymentId,
        checkoutFields: fields.map((field) => ({ fieldKey: field.fieldKey, value: answers[field.fieldKey] || '' })).filter((item) => item.value),
      });
      navigate(`/orders/${id}`);
    } catch (err: any) {
      setError(err.message || 'Could not place order');
    } finally {
      setBusy(false);
    }
  }

  async function pay(event: FormEvent) {
    event.preventDefault();
    const selected = methods.find((item) => item.id === payment);
    if (selected?.kind !== 'razorpay') return submit(event);
    const key = env.razorpayKeyId;
    if (!key) {
      setError('Razorpay key is missing');
      return;
    }
    if (!window.Razorpay) {
      await new Promise<void>((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.onload = () => resolve();
        script.onerror = () => reject(new Error('Could not load Razorpay'));
        document.body.appendChild(script);
      });
    }
    const rzp = new window.Razorpay!({
      key,
      amount: Math.round(total * 100),
      currency,
      name: 'Swanand Online',
      description: 'Grocery order',
      handler: (response: any) => submit(event, response.razorpay_payment_id),
    });
    rzp.open();
  }

  if (!ready || !isLoggedIn(user)) {
    return <main className="page"><p className="muted">Loading checkout…</p></main>;
  }

  return (
    <main className="page">
      <div className="page-head">
        <p className="eyebrow">Secure checkout</p>
        <h1>Checkout</h1>
        <p className="muted">Confirm delivery details and choose how you want to pay.</p>
      </div>
      <div className="checkout-layout">
        <form className="form" onSubmit={pay}>
          <section className="panel">
            <h2>Delivery address</h2>
            <label>
              Address
              <textarea value={address} onChange={(e) => setAddress(e.target.value)} rows={4} required placeholder="House, street, area, city" />
            </label>
            {deliveryAreas.length ? (
              <label>
                Delivery area
                <select value={selectedAreaKey} required onChange={(e) => setSelectedAreaKey(e.target.value)}>
                  <option value="">Select your delivery area</option>
                  {deliveryAreas.map((area) => (
                    <option key={areaKey(area)} value={areaKey(area)}>
                      {area.name}{area.region ? `, ${area.region}` : ''} · {formatMoney(area.charge, currency)}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <p className="muted">Delivery areas are not configured. Your address will be checked when the order is placed.</p>
            )}
            {selectedArea ? <p className="muted">Delivery to {selectedArea.name}: {formatMoney(deliveryCharge, currency)}</p> : null}
            {fields.map((field) => (
              <label key={field.fieldKey}>
                {field.name}
                {field.options.length ? (
                  <select
                    value={answers[field.fieldKey] || ''}
                    required={field.required}
                    onChange={(e) => setAnswers((current) => ({ ...current, [field.fieldKey]: e.target.value }))}
                  >
                    <option value="">Select</option>
                    {field.options.map((option) => (
                      <option key={option}>{option}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    value={answers[field.fieldKey] || ''}
                    required={field.required}
                    maxLength={field.maxLength}
                    onChange={(e) => setAnswers((current) => ({ ...current, [field.fieldKey]: e.target.value }))}
                    placeholder={field.placeholder}
                  />
                )}
                {field.helpText ? <span className="muted">{field.helpText}</span> : null}
              </label>
            ))}
          </section>

          <section className="panel">
            <h2>Payment method</h2>
            <div className="pay-methods">
              {methods.map((method) => (
                <label key={method.id} className={payment === method.id ? 'pay-method active' : 'pay-method'}>
                  <input type="radio" name="pay" checked={payment === method.id} onChange={() => setPayment(method.id)} />
                  <span>
                    <strong>{method.label}</strong>
                    <small>{paymentHint(method)}</small>
                  </span>
                </label>
              ))}
            </div>
          </section>

          {error ? <p className="error">{error}</p> : null}
          <button className="btn wide" type="submit" disabled={busy || !items.length || !meetsMinimumOrder || (deliveryAreas.length > 0 && !selectedArea)}>
            {busy ? 'Placing order…' : `Place order · ${formatMoney(total, currency)}`}
          </button>
        </form>

        <aside className="panel summary">
          <h2>Order summary</h2>
          <p className="muted">{itemCount} {itemCount === 1 ? 'item' : 'items'}</p>
          {items.map((item) => (
            <div className="summary-line" key={item.lineKey}>
              <img src={item.imageUrl || publicAsset('logo.png')} alt="" />
              <div>
                <strong>{item.title}</strong>
                <div className="muted">{item.unit || '1 pc'} · Qty {item.quantity}</div>
              </div>
              <div className="price">{formatMoney(item.unitPrice * item.quantity, currency)}</div>
            </div>
          ))}
          {!items.length ? <p className="muted">Your cart is empty.</p> : null}
          <div className="bill-row">
            <span>Subtotal</span>
            <span>{formatMoney(subtotal, currency)}</span>
          </div>
          {promo?.discountTotal ? (
            <div className="bill-row">
              <span>Discount</span>
              <span>−{formatMoney(promo.discountTotal, currency)}</span>
            </div>
          ) : null}
          <div className="bill-row">
            <span>Delivery{selectedArea ? ` · ${selectedArea.name}` : ''}</span>
            <span>{formatMoney(deliveryCharge, currency)}</span>
          </div>
          {!meetsMinimumOrder ? (
            <p className="notice">Add {formatMoney(minimumOrderAmount - discountedSubtotal, currency)} more to reach the {formatMoney(minimumOrderAmount, currency)} minimum.</p>
          ) : null}
          <div className="bill-row total">
            <strong>To pay</strong>
            <strong className="price">{formatMoney(total, currency)}</strong>
          </div>
          <p>
            <Link to="/cart">Back to cart</Link>
          </p>
        </aside>
      </div>
    </main>
  );
}
