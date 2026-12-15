import React, { useEffect, useState } from 'react';
import CartService from '../cartService';
import { useAuth } from '../context/AuthContext.jsx';
import { getToken } from '../services/api.jsx';
import { fmt } from '../i18nAdmin';
import { nm, errText } from '../i18nPages';
import './CartPage.css';

export default function CartPage({
  t,
  userId,
  cart,
  isConnected,
  onRequireLogin,
  onCartUpdated,
  onBackToComposer,
  onOrderConfirmed,
}) {
  const { user } = useAuth();
  const isLoggedIn = Boolean(isConnected && user && getToken());

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      const fullName = `${user.prenom || ''} ${user.nom || ''}`.trim();
      if (fullName && !customerName) setCustomerName(fullName);
      const digits = String(user.telephone || '').replace(/\D/g, '').slice(-8);
      if (digits.length === 8 && !customerPhone) setCustomerPhone(digits);
    }
  }, [user]);

  const items = cart?.items || [];
  const total = Number(cart?.total || 0);

  const handleQuantityChange = async (item, delta) => {
    const newQty = item.quantity + delta;
    try {
      if (newQty <= 0) {
        await CartService.removeItem(userId, item.id);
      } else {
        await CartService.updateQuantity(userId, item.id, newQty);
      }
      await onCartUpdated?.();
    } catch (err) {
      alert(errText(t, err.message) || t.ctUpdateErr);
    }
  };

  const handleRemove = async (itemId) => {
    try {
      await CartService.removeItem(userId, itemId);
      await onCartUpdated?.();
    } catch (err) {
      alert(errText(t, err.message) || t.ctRemoveErr);
    }
  };

  const handleNameChange = (e) => {
    const value = e.target.value;
    if (/^[\p{L}\s'-]*$/u.test(value)) {
      setCustomerName(value);
      setFormError('');
    }
  };

  const handlePhoneChange = (e) => {
    const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 8);
    setCustomerPhone(digitsOnly);
    setFormError('');
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (items.length === 0) return;

    if (!isLoggedIn) {
      setFormError(t.ctNeedLogin);
      onRequireLogin?.();
      return;
    }

    const trimmedName = customerName.trim().replace(/\s+/g, ' ');
    const fullNameRegex = /^[\p{L}'-]+(?:\s+[\p{L}'-]+)+$/u;

    if (!fullNameRegex.test(trimmedName)) {
      setFormError(t.ctNameReq);
      return;
    }

    if (!/^\d{8}$/.test(customerPhone)) {
      setFormError(t.ctPhoneReq);
      return;
    }

    setSubmitting(true);
    setFormError('');
    try {
      const order = await CartService.checkout(userId, {
        pickupMode: 'RETRAIT_SUR_PLACE',
        customerName: trimmedName,
        customerPhone,
        notes,
      });
      await onCartUpdated?.();
      onOrderConfirmed?.(order);
    } catch (err) {
      alert(errText(t, err.message) || t.ctCheckoutErr);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="cart-wrapper">
      <div className="page-header">
        <h1>{t.ctTitle}</h1>
        <p>{t.ctSubtitle}</p>
      </div>

      {items.length === 0 ? (
        <div className="empty-cart-card">
          <p>{t.ctEmpty}</p>
          <button
            type="button"
            className="btn-primary"
            style={{ marginTop: '14px' }}
            onClick={onBackToComposer}
          >
            {t.ctCompose}
          </button>
        </div>
      ) : (
        <div className="cart-grid">
          <div className="cart-items-col">
            {items.map((item) => (
              <div key={item.id} className="cart-item-card">
                <div className="cart-item-info">
                  <h3>{nm(t, item.productName)}</h3>
                  <p>{fmt(t.ctUnitPrice, { p: Number(item.unitPrice).toFixed(2) })}</p>
                </div>

                <div className="cart-item-controls">
                  <div className="qty-box">
                    <button
                      type="button"
                      onClick={() => handleQuantityChange(item, -1)}
                    >
                      −
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => handleQuantityChange(item, 1)}
                    >
                      +
                    </button>
                  </div>

                  <div className="line-price">
                    {(item.unitPrice * item.quantity).toFixed(2)} DT
                  </div>

                  <button
                    type="button"
                    className="btn-delete"
                    onClick={() => handleRemove(item.id)}
                    title={t.ctDelete}
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>

          <form className="checkout-card" onSubmit={handleCheckout} noValidate>
            <h3>{t.ctPickupTitle}</h3>
            <div
              style={{
                background: '#f7ecee',
                border: '1.5px solid var(--bordeaux)',
                borderRadius: '10px',
                padding: '12px 14px',
                marginBottom: '16px',
                color: 'var(--bordeaux)',
                fontWeight: '700',
              }}
            >
              {t.ctPickup}
            </div>

            {!isLoggedIn ? (
              <div
                style={{
                  padding: '14px',
                  borderRadius: '10px',
                  backgroundColor: '#fef3c7',
                  color: '#92400e',
                  fontSize: '0.9rem',
                  fontWeight: '600',
                  marginBottom: '16px',
                }}
              >
                {t.ctLoginBox}
              </div>
            ) : (
              <>
                <label>
                  {t.ctName} <span style={{ color: '#dc2626' }}>*</span>
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={handleNameChange}
                  required
                />

                <label>
                  {t.ctPhone} <span style={{ color: '#dc2626' }}>*</span>
                </label>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={8}
                  value={customerPhone}
                  onChange={handlePhoneChange}
                  required
                />

                <label>{t.ctNotes}</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </>
            )}

            {formError && (
              <div
                style={{
                  marginTop: '12px',
                  padding: '10px 12px',
                  borderRadius: '8px',
                  backgroundColor: '#fee2e2',
                  color: '#b91c1c',
                  fontSize: '0.85rem',
                  fontWeight: '700',
                }}
              >
                {formError}
              </div>
            )}

            <div className="checkout-total-row">
              <span>{t.ctTotalLabel}</span>
              <strong>{total.toFixed(2)} DT</strong>
            </div>

            {isLoggedIn ? (
              <button
                type="submit"
                className="btn-primary full-width"
                disabled={submitting}
              >
                {submitting ? t.ctValidating : t.ctValidate}
              </button>
            ) : (
              <button
                type="button"
                className="btn-primary full-width"
                onClick={() => onRequireLogin?.()}
              >
                {t.ctLoginToOrder}
              </button>
            )}
          </form>
        </div>
      )}
    </div>
  );
}