import { useState } from "react";

export default function Panier({
  cart,
  message,
  onBackToOrders,
  onRemoveItem,
  onClearCart,
  currency = "DT",
}) {
  const [paid, setPaid] = useState(false);

  const total = cart.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );

  const handlePay = async () => {
    await onClearCart();
    setPaid(true);
  };

  return (
    <section className="page-container narrow-container">
      <span className="eyebrow">COMMANDE</span>
      <h1 className="page-title">MON PANIER</h1>

      {message && !paid && <p className="feedback-success">{message}</p>}
      {paid && (
        <p className="feedback-success">
          Paiement effectué avec succès ! Merci pour votre commande.
        </p>
      )}

      <div className="pp-card">
        {cart.length === 0 ? (
          <div className="empty-card">
            <p className="muted-text">Votre panier est vide.</p>
            <button
              type="button"
              className="btn-outline"
              style={{ marginTop: "14px" }}
              onClick={onBackToOrders}
            >
              VOIR MES COMMANDES
            </button>
          </div>
        ) : (
          <>
            <div className="order-items">
              {cart.map((item) => (
                <div key={item.id} className="order-item-line">
                  <span>
                    <strong>
                      {item.quantity}x {item.productName}
                    </strong>
                  </span>
                  <div className="order-actions">
                    <span className="item-price">
                      {(item.unitPrice * item.quantity).toFixed(2)} {currency}
                    </span>
                    <button
                      type="button"
                      className="btn-ghost"
                      onClick={() => onRemoveItem(item.id)}
                      title="Supprimer"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="order-card-bottom">
              <span className="order-total">
                Total : {total.toFixed(2)} {currency}
              </span>
              <div className="order-actions">
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={onClearCart}
                >
                  VIDER
                </button>
                <button
                  type="button"
                  className="btn-burgundy btn-pill"
                  onClick={handlePay}
                >
                  PAYER
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}