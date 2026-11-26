import React, { useState, useEffect } from 'react';
import './App.css';
import CartService from './Services/CartService';
import PizzaCustomizer from './Components/PizzaCustomizer';
import CartPage from './Components/CartPage';

const ORDER_STEPS = [
  {
    key: 'RECUE',
    title: 'Commande reçue',
    desc: 'Votre commande a bien été enregistrée par la pizzeria.',
    icon: '📋',
  },
  {
    key: 'PREPARATION',
    title: 'En préparation',
    desc: 'Nos pizzaïolos étalent la pâte et préparent vos garnitures.',
    icon: '👨‍🍳',
  },
  {
    key: 'FOUR',
    title: 'Cuisson au four',
    desc: 'Votre pizza dore à 400°C dans notre four traditionnel.',
    icon: '🔥',
  },
  {
    key: 'PRETE',
    title: 'Prête pour le retrait',
    desc: 'Votre commande est prête ! Vous pouvez la récupérer en boutique.',
    icon: '🍕',
  },
];

export default function App() {
  const userId = 1;
  const [activeTab, setActiveTab] = useState('composer');
  const [cart, setCart] = useState(null);
  const [draftPizza, setDraftPizza] = useState(null);
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [stepIndex, setStepIndex] = useState(0);

  const loadCart = async () => {
    try {
      const data = await CartService.getCart(userId);
      setCart(data);
    } catch (err) {
      console.error('Erreur chargement panier:', err);
    }
  };

  useEffect(() => {
    loadCart();
  }, []);

  const lignes = cart?.lignes || cart?.items || [];
  const totalItems = lignes.reduce(
    (sum, item) => sum + (item.quantite ?? item.quantity ?? 1),
    0
  );
  const totalAmount = Number(cart?.total || 0);

  const handleBackToComposer = () => {
    if (draftPizza) {
      setDraftPizza({ ...draftPizza, isEditing: true });
    }
    setActiveTab('composer');
  };

  const handleOrderConfirmed = (order) => {
    setConfirmedOrder(order);
    setStepIndex(0);
    setDraftPizza(null);
    setActiveTab('tracking');
  };

  return (
    <div className="app-shell">
      <header className="top-nav">
        <div
          className="brand-logo"
          style={{ cursor: 'pointer' }}
          onClick={() => setActiveTab('composer')}
        >
          PIZZA PETE'S <span className="brand-dot">.</span>
        </div>

        <nav className="nav-links">
          <button
            type="button"
            className={`nav-link ${activeTab === 'composer' ? 'active' : ''}`}
            onClick={() => setActiveTab('composer')}
          >
            Composer
          </button>
          <button
            type="button"
            className={`nav-link ${activeTab === 'cart' ? 'active' : ''}`}
            onClick={() => setActiveTab('cart')}
          >
            Votre commande
          </button>
          {confirmedOrder && (
            <button
              type="button"
              className={`nav-link ${activeTab === 'tracking' ? 'active' : ''}`}
              onClick={() => setActiveTab('tracking')}
            >
              Suivi de commande
            </button>
          )}
        </nav>

        <button
          type="button"
          className="cart-pill"
          onClick={() => setActiveTab('cart')}
        >
          <span>🛍️ {totalAmount.toFixed(2)} €</span>
          <span className="cart-badge">{totalItems}</span>
        </button>
      </header>

      <main className="main-container">
        {activeTab === 'composer' && (
          <PizzaCustomizer
            userId={userId}
            draftPizza={draftPizza}
            onSaveDraft={setDraftPizza}
            onCartUpdated={loadCart}
          />
        )}

        {activeTab === 'cart' && (
          <CartPage
            userId={userId}
            cart={cart}
            onCartUpdated={loadCart}
            onBackToComposer={handleBackToComposer}
            onOrderConfirmed={handleOrderConfirmed}
          />
        )}

        {activeTab === 'tracking' && confirmedOrder && (
          <div className="tracking-card">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '20px',
                paddingBottom: '16px',
                borderBottom: '1px solid var(--border-light)',
              }}
            >
              <div>
                <span
                  style={{
                    fontSize: '0.8rem',
                    fontWeight: '800',
                    color: 'var(--bordeaux)',
                    textTransform: 'uppercase',
                  }}
                >
                  Suivi en temps réel
                </span>
                <h1 style={{ fontSize: '1.6rem', marginTop: '4px' }}>
                  COMMANDE #{confirmedOrder.id || confirmedOrder.idCommande || '101'}
                </h1>
              </div>

              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: '800' }}>{confirmedOrder.nomClient}</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Tél : {confirmedOrder.telephoneClient}
                </div>
              </div>
            </div>

            {/* Étapes du suivi */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {ORDER_STEPS.map((step, idx) => {
                const isDone = idx < stepIndex;
                const isCurrent = idx === stepIndex;
                return (
                  <div
                    key={step.key}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '16px',
                      padding: '16px',
                      borderRadius: '14px',
                      border: isCurrent
                        ? '2px solid var(--bordeaux)'
                        : '1px solid var(--border-light)',
                      backgroundColor: isCurrent
                        ? '#fdf6f7'
                        : isDone
                        ? '#f0fdf4'
                        : 'var(--bg-cream)',
                      opacity: idx > stepIndex ? 0.55 : 1,
                    }}
                  >
                    <div style={{ fontSize: '1.8rem' }}>
                      {isDone ? '✅' : step.icon}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: '800', fontSize: '1rem' }}>
                        {step.title}
                      </div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                        {step.desc}
                      </div>
                    </div>
                    {isCurrent && (
                      <span
                        style={{
                          backgroundColor: 'var(--bordeaux)',
                          color: '#fff',
                          fontSize: '0.75rem',
                          fontWeight: '800',
                          padding: '4px 10px',
                          borderRadius: '999px',
                        }}
                      >
                        EN COURS
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Boutons d'action */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginTop: '24px',
                paddingTop: '18px',
                borderTop: '1px solid var(--border-light)',
                gap: '12px',
              }}
            >
              <button
                type="button"
                className="btn-primary"
                onClick={() => setActiveTab('composer')}
              >
                NOUVELLE COMMANDE
              </button>

              {stepIndex < ORDER_STEPS.length - 1 && (
                <button
                  type="button"
                  onClick={() => setStepIndex((prev) => prev + 1)}
                  style={{
                    background: 'transparent',
                    border: '1.5px solid var(--bordeaux)',
                    color: 'var(--bordeaux)',
                    borderRadius: '10px',
                    padding: '11px 16px',
                    fontWeight: '700',
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                  }}
                >
                  Simuler étape suivante →
                </button>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}