import { useEffect, useState } from "react";

const API_URL = "http://localhost:8080/api/orders";

function HeartIcon({ filled }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill={filled ? "var(--red)" : "none"}
      stroke={filled ? "var(--red)" : "#666"}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );
}

function OrderCard({ order, onToggleFavorite, onReorder }) {
  return (
    <div className="tracking-card">
      <div className="tracking-card-header">
        <h3>Commande #{order.orderCode}</h3>
        <div className="card-actions">
          <span className="tracking-badge">{order.status}</span>
          <button
            type="button"
            className="btn-fav"
            onClick={() => onToggleFavorite(order.orderCode)}
            title={order.favorite ? "Retirer des favoris" : "Ajouter aux favoris"}
          >
            <HeartIcon filled={order.favorite} />
          </button>
        </div>
      </div>

      {order.items &&
        order.items.map((item) => (
          <div key={item.id} className="tracking-row">
            <span className={item.available ? "" : "item-unavailable"}>
              {item.quantity}x {item.productName}{" "}
              {!item.available && "(Indisponible)"}
            </span>
            <span className="tracking-value">
              {(item.unitPrice * item.quantity).toFixed(2)} DT
            </span>
          </div>
        ))}

      <div className="card-footer-action">
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => onReorder(order.orderCode)}
        >
          Commander
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const [view, setView] = useState("historique"); // "historique" | "favoris" | "panier"
  const [orderCode, setOrderCode] = useState("");
  const [orders, setOrders] = useState([]);
  const [cart, setCart] = useState([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [paid, setPaid] = useState(false);

  const fetchOrders = async () => {
    try {
      const res = await fetch(API_URL);
      if (res.ok) setOrders(await res.json());
    } catch {
      setError("Impossible de contacter le serveur (:8080).");
    }
  };

  const fetchCart = async () => {
    try {
      const res = await fetch(`${API_URL}/cart`);
      if (res.ok) setCart(await res.json());
    } catch {
      // Serveur indisponible
    }
  };

  useEffect(() => {
    fetchOrders();
    fetchCart();
  }, []);

  const handleToggleFavorite = async (code) => {
    try {
      const res = await fetch(`${API_URL}/${encodeURIComponent(code)}/favorite`, {
        method: "PATCH",
      });
      if (!res.ok) return;

      const updated = await res.json();
      setOrders((prev) =>
        prev.map((o) => (o.orderCode === code ? updated : o))
      );
    } catch {
      setError("Erreur lors de la mise à jour des favoris.");
    }
  };

  const handleReorder = async (code) => {
    setError("");
    setMessage("");
    setPaid(false);

    try {
      const res = await fetch(`${API_URL}/${encodeURIComponent(code)}/reorder`, {
        method: "POST",
      });
      if (!res.ok) throw new Error();

      const added = await res.json();
      await fetchCart();
      setMessage(`${added.length} article(s) de #${code} ajouté(s) au panier.`);
      setView("panier");
    } catch {
      setError("Erreur lors de l'ajout au panier.");
    }
  };

  const filteredOrders = orders.filter((o) =>
    o.orderCode.toUpperCase().includes(orderCode.trim().toUpperCase())
  );

  const favoriteOrders = orders.filter((o) => o.favorite);

  const cartTotal = cart.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );

  return (
    <div className="app-layout">
      <header className="header">
        <a
          href="#top"
          className="brand"
          onClick={(e) => {
            e.preventDefault();
            setView("historique");
          }}
        >
          Pizza Pete&apos;s
        </a>

        <nav className="nav">
          <button
            type="button"
            className={`nav-btn ${view === "historique" ? "active" : ""}`}
            onClick={() => setView("historique")}
          >
            Suivi commande
          </button>

          <button
            type="button"
            className={`nav-btn ${view === "favoris" ? "active" : ""}`}
            onClick={() => setView("favoris")}
          >
            Favoris ({favoriteOrders.length})
          </button>

          <button
            type="button"
            className={`nav-btn ${view === "panier" ? "active" : ""}`}
            onClick={() => {
              setPaid(false);
              setView("panier");
            }}
          >
            Panier ({cart.length})
          </button>
        </nav>

        <span className="hello">Espace Client</span>
      </header>

      <main className="tracking-section">
        {error && <p className="tracking-error">{error}</p>}

        {view === "historique" && (
          <>
            <h1>Suivi & Historique des commandes</h1>
            <p className="tracking-sub">
              Consultez vos anciennes commandes et leur statut en temps réel.
            </p>

            <div className="tracking-form">
              <input
                type="text"
                className="tracking-input"
                placeholder="Rechercher par code (ex: cmd-001 ou CMD-001)"
                value={orderCode}
                onChange={(e) => setOrderCode(e.target.value)}
              />
            </div>

            {filteredOrders.length === 0 ? (
              <p className="tracking-sub">Aucune commande trouvée.</p>
            ) : (
              filteredOrders.map((ord) => (
                <OrderCard
                  key={ord.id}
                  order={ord}
                  onToggleFavorite={handleToggleFavorite}
                  onReorder={handleReorder}
                />
              ))
            )}
          </>
        )}

        {view === "favoris" && (
          <>
            <h1>Mes commandes favorites</h1>
            <p className="tracking-sub">
              Retrouvez vos commandes enregistrées et recommandez en un clic.
            </p>

            {favoriteOrders.length === 0 ? (
              <p className="tracking-sub">
                Aucune commande favorite pour le moment. Clique sur le cœur dans l&apos;historique pour en ajouter.
              </p>
            ) : (
              favoriteOrders.map((ord) => (
                <OrderCard
                  key={ord.id}
                  order={ord}
                  onToggleFavorite={handleToggleFavorite}
                  onReorder={handleReorder}
                />
              ))
            )}
          </>
        )}

        {view === "panier" && (
          <>
            <h1>Mon Panier</h1>
            {message && <p className="tracking-success">{message}</p>}

            <div className="tracking-card">
              {cart.length === 0 ? (
                <p className="tracking-sub">Votre panier est vide.</p>
              ) : (
                <>
                  {cart.map((item) => (
                    <div key={item.id} className="tracking-row">
                      <span>
                        {item.quantity}x {item.productName}
                      </span>
                      <span className="tracking-value">
                        {(item.unitPrice * item.quantity).toFixed(2)} DT
                      </span>
                    </div>
                  ))}

                  <div className="tracking-row total-row">
                    <span className="tracking-label">Total à payer</span>
                    <span className="tracking-value">{cartTotal.toFixed(2)} DT</span>
                  </div>

                  <div className="card-footer-action">
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => setPaid(true)}
                    >
                      Payer
                    </button>
                  </div>

                  {paid && (
                    <p className="tracking-success">
                      Paiement effectué avec succès ! Merci pour votre commande.
                    </p>
                  )}
                </>
              )}
            </div>
          </>
        )}
      </main>

      <footer className="footer">Pizza Pete&apos;s — Espace Client</footer>
    </div>
  );
}