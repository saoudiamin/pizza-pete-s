import React, { useState } from 'react';
import CartService from '../Services/CartService';

export default function CartPage({
  userId,
  cart,
  onCartUpdated,
  onBackToComposer,
  onOrderConfirmed,
}) {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const lignes = cart?.lignes || cart?.items || [];
  const total = Number(cart?.total || 0);

  const getLineId = (ligne) => {
    if (!ligne) return undefined;
    const directId =
      ligne.id ??
      ligne.idLignePanier ??
      ligne.idLigne ??
      ligne.itemId ??
      ligne.idPanierItem ??
      ligne.cartItemId ??
      ligne.lignePanierId;
    if (directId !== undefined && directId !== null) return directId;

    const dynamicKey = Object.keys(ligne).find(
      (k) =>
        (k.toLowerCase().startsWith('id') || k.toLowerCase().endsWith('id')) &&
        typeof ligne[k] !== 'object'
    );
    return dynamicKey ? ligne[dynamicKey] : undefined;
  };

  const getLinePrice = (ligne) => {
    const qty = ligne.quantite ?? ligne.quantity ?? 1;
    const raw =
      ligne.sousTotal ??
      ligne.prixTotal ??
      ligne.total ??
      (ligne.prixUnitaire != null
        ? ligne.prixUnitaire * qty
        : ligne.unitPrice != null
        ? ligne.unitPrice * qty
        : ligne.prix ?? ligne.price);
    return Number(raw || 0);
  };

  const handleQuantityChange = async (ligne, delta) => {
    const lineId = getLineId(ligne);
    if (lineId === undefined) return;

    const currentQty = ligne.quantite ?? ligne.quantity ?? 1;
    const newQty = currentQty + delta;

    try {
      if (newQty <= 0) {
        await CartService.removeItem(userId, lineId);
      } else {
        await CartService.updateQuantity(userId, lineId, newQty);
      }
      await onCartUpdated();
    } catch (err) {
      alert(err.message || 'Erreur lors de la mise à jour de la quantité');
    }
  };

  const handleRemove = async (ligne) => {
    const lineId = getLineId(ligne);
    if (lineId === undefined) return;

    try {
      await CartService.removeItem(userId, lineId);
      await onCartUpdated();
    } catch (err) {
      alert(err.message || 'Erreur lors de la suppression de l’article');
    }
  };

  // Empêche la saisie de chiffres dans le nom et prénom (lettres, accents, espaces, tirets uniquement)
  const handleNameChange = (e) => {
    const value = e.target.value;
    if (/^[a-zA-ZÀ-ÿ\s'-]*$/.test(value)) {
      setCustomerName(value);
      setFormError('');
    }
  };

  // Empêche la saisie de lettres et limite strictement à 8 chiffres
  const handlePhoneChange = (e) => {
    const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 8);
    setCustomerPhone(digitsOnly);
    setFormError('');
  };

  const handleCheckout = async (e) => {
    e.preventDefault();
    if (lignes.length === 0) return;

    // Normalise les espaces multiples et vérifie la présence d'un nom et d'un prénom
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
        modeRecuperation: 'RETRAIT_SUR_PLACE',
        nomClient: trimmedName,
        telephoneClient: customerPhone,
        notes,
      });
      await onCartUpdated();
      onOrderConfirmed({
        ...order,
        nomClient: trimmedName,
        telephoneClient: customerPhone,
        notes,
        totalCommande: total,
        articles: lignes,
      });
    } catch (err) {
      alert(err.message || 'Erreur lors de la validation de la commande');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="cart-wrapper">
      <button
        type="button"
        onClick={onBackToComposer}
        style={{
          background: 'transparent',
          border: '1.5px solid var(--bordeaux)',
          color: 'var(--bordeaux)',
          borderRadius: '10px',
          padding: '8px 16px',
          fontWeight: '700',
          fontSize: '0.9rem',
          cursor: 'pointer',
          marginBottom: '18px',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
        }}
      >
        ← Retour pour modifier la pizza
      </button>

      <div className="page-header">
        <h1>VOTRE COMMANDE</h1>
        <p>Vérifiez vos pizzas avant de valider le retrait en boutique.</p>
      </div>

      {lignes.length === 0 ? (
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
          {/* Liste des articles */}
          <div className="cart-items-col">
            {lignes.map((ligne, index) => {
              const lineId = getLineId(ligne);
              const qty = ligne.quantite ?? ligne.quantity ?? 1;
              return (
                <div key={lineId ?? `ligne-${index}`} className="cart-item-card">
                  <div className="cart-item-info">
                    <h3>{ligne.pizza?.nom || ligne.nomPizza || 'Pizza personnalisée'}</h3>
                    <p>
                      Taille : {ligne.taille?.nom || ligne.nomTaille || 'Moyenne'} • Pâte :{' '}
                      {ligne.pate?.nom || ligne.nomPate || 'Classique'}
                    </p>
                    {ligne.garnitures && ligne.garnitures.length > 0 && (
                      <small>
                        Garnitures :{' '}
                        {ligne.garnitures
                          .map((g) => (typeof g === 'string' ? g : g.nom))
                          .join(', ')}
                      </small>
                    )}
                  </div>

                  <div className="cart-item-controls">
                    <div className="qty-box">
                      <button
                        type="button"
                        onClick={() => handleQuantityChange(ligne, -1)}
                      >
                        −
                      </button>
                      <span>{qty}</span>
                      <button
                        type="button"
                        onClick={() => handleQuantityChange(ligne, 1)}
                      >
                        +
                      </button>
                    </div>

                    <div className="line-price">
                      {getLinePrice(ligne).toFixed(2)} €
                    </div>

                    <button
                      type="button"
                      className="btn-delete"
                      onClick={() => handleRemove(ligne)}
                      title="Supprimer"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Récapitulatif et validation Retrait sur place */}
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
              <strong>{total.toFixed(2)} €</strong>
            </div>

            <button
              type="submit"
              className="btn-primary full-width"
              disabled={submitting}
            >
              {submitting ? 'VALIDATION...' : 'VALIDER LA COMMANDE'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}