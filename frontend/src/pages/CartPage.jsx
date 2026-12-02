import React, { useEffect, useState } from 'react';
import CartService from '../cartService';
import { useAuth } from '../context/AuthContext.jsx';
import { getToken } from '../services/api.jsx';
import './CartPage.css';

export default function CartPage({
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
      alert(err.message || 'Erreur lors de la mise à jour de la quantité');
    }
  };

  const handleRemove = async (itemId) => {
    try {
      await CartService.removeItem(userId, itemId);
      await onCartUpdated?.();
    } catch (err) {
      alert(err.message || 'Erreur lors de la suppression de l’article');
    }
  };

  const handleNameChange = (e) => {
    const value = e.target.value;
    if (/^[a-zA-ZÀ-ÿ\s'-]*$/.test(value)) {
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
      setFormError('Vous devez être connecté pour valider une commande.');
      onRequireLogin?.();
      return;
    }

    const trimmedName = customerName.trim().replace(/\s+/g, ' ');
    const fullNameRegex = /^[a-zA-ZÀ-ÿ'-]+(?:\s+[a-zA-ZÀ-ÿ'-]+)+$/;

    if (!fullNameRegex.test(trimmedName)) {
      setFormError('Le nom et le prénom sont obligatoires (lettres uniquement, séparés par un espace).');
      return;
    }

    if (!/^\d{8}$/.test(customerPhone)) {
      setFormError('Le numéro de téléphone doit contenir exactement 8 chiffres.');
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
      alert(err.message || 'Erreur lors de la validation de la commande');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="cart-wrapper">
      <div className="page-header">
        <h1>VOTRE COMMANDE</h1>
        <p>Vérifiez vos pizzas avant de valider le retrait en boutique.</p>
      </div>

      {items.length === 0 ? (
        <div className="empty-cart-card">
          <p>Votre panier est actuellement vide.</p>
          <button
            type="button"
            className="btn-primary"
            style={{ marginTop: '14px' }}
            onClick={onBackToComposer}
          >
            COMPOSER UNE PIZZA
          </button>
        </div>
      ) : (
        <div className="cart-grid">
          <div className="cart-items-col">
            {items.map((item) => (
              <div key={item.id} className="cart-item-card">
                <div className="cart-item-info">
                  <h3>{item.productName}</h3>
                  <p>Prix unitaire : {Number(item.unitPrice).toFixed(2)} DT</p>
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
                    title="Supprimer"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>

          <form className="checkout-card" onSubmit={handleCheckout} noValidate>
            <h3>MODE DE RÉCUPÉRATION</h3>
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
              🏪 Retrait sur place (prêt en ~15–20 min)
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
                🔒 Vous devez vous connecter à votre compte pour valider votre commande.
              </div>
            ) : (
              <>
                <label>
                  Nom et prénom <span style={{ color: '#dc2626' }}>*</span>
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={handleNameChange}
                  required
                />

                <label>
                  Téléphone (8 chiffres) <span style={{ color: '#dc2626' }}>*</span>
                </label>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={8}
                  value={customerPhone}
                  onChange={handlePhoneChange}
                  required
                />

                <label>Instructions (optionnel)</label>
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
              <span>TOTAL À PAYER SUR PLACE</span>
              <strong>{total.toFixed(2)} DT</strong>
            </div>

            {isLoggedIn ? (
              <button
                type="submit"
                className="btn-primary full-width"
                disabled={submitting}
              >
                {submitting ? 'VALIDATION...' : 'VALIDER LA COMMANDE'}
              </button>
            ) : (
              <button
                type="button"
                className="btn-primary full-width"
                onClick={() => onRequireLogin?.()}
              >
                SE CONNECTER POUR COMMANDER
              </button>
            )}
          </form>
        </div>
      )}
    </div>
  );
}