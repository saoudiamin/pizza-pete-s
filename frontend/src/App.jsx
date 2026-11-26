import { useEffect, useState } from "react";
import MesCommandes from "./pages/MesCommandes";
import Panier from "./pages/Panier";
import AdminOrders from "./pages/AdminOrders";

const API_URL = "http://localhost:8080/api/orders";
const CURRENCY = "DT";

function BagIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </svg>
  );
}

function LoginIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
      <polyline points="10 17 15 12 10 7" />
      <line x1="15" y1="12" x2="3" y2="12" />
    </svg>
  );
}

export default function App() {
  const [page, setPage] = useState("commandes");
  const [isConnected, setIsConnected] = useState(false);

  const [orders, setOrders] = useState([]);
  const [adminOrders, setAdminOrders] = useState([]);
  const [cart, setCart] = useState([]);
  const [cartMessage, setCartMessage] = useState("");
  const [error, setError] = useState("");

  const fetchOrders = async () => {
    try {
      const res = await fetch(API_URL);
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
        setAdminOrders(data);
      }
    } catch {
      setError("Impossible de contacter le serveur (:8080).");
    }
  };

  const fetchCart = async () => {
    try {
      const res = await fetch(`${API_URL}/cart`);
      if (res.ok) setCart(await res.json());
    } catch {
      // Silencieux
    }
  };

  const fetchAdminByStatus = async (status) => {
    try {
      const url = status === "ALL" ? API_URL : `${API_URL}?status=${status}`;
      const res = await fetch(url);
      if (res.ok) setAdminOrders(await res.json());
    } catch {
      setError("Erreur lors du filtrage des commandes.");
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
      setOrders((prev) => prev.map((o) => (o.orderCode === code ? updated : o)));
    } catch {
      setError("Erreur lors de la mise à jour des favoris.");
    }
  };

  const handleReorder = async (code) => {
    setError("");
    setCartMessage("");
    try {
      const res = await fetch(`${API_URL}/${encodeURIComponent(code)}/reorder`, {
        method: "POST",
      });
      if (!res.ok) throw new Error();
      const added = await res.json();
      await fetchCart();
      setCartMessage(
        `${added.length} article(s) disponible(s) de #${code} ajouté(s) au panier.`
      );
      setPage("panier");
    } catch {
      setError("Erreur lors de l'ajout au panier.");
    }
  };

  const handleRemoveCartItem = async (id) => {
    try {
      const res = await fetch(`${API_URL}/cart/${id}`, { method: "DELETE" });
      if (res.ok) await fetchCart();
    } catch {
      setError("Erreur lors de la suppression de l'article.");
    }
  };

  const handleClearCart = async () => {
    try {
      const res = await fetch(`${API_URL}/cart`, { method: "DELETE" });
      if (res.ok) setCart([]);
    } catch {
      setError("Erreur lors du vidage du panier.");
    }
  };

  const cartTotal = cart.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );

  return (
    <div className="app-shell">
      <header className="navbar">
        <button
          type="button"
          className="brand-logo"
          onClick={() => setPage("commandes")}
        >
          PIZZA PETE&apos;S <span className="brand-dot">.</span>
        </button>

        <nav className="nav-links">
          <button
            type="button"
            className={`nav-link ${page === "accueil" ? "active" : ""}`}
            onClick={() => setPage("accueil")}
          >
            Accueil
          </button>
          <button
            type="button"
            className={`nav-link ${page === "menu" ? "active" : ""}`}
            onClick={() => setPage("menu")}
          >
            Menu
          </button>
          <button
            type="button"
            className={`nav-link ${page === "composer" ? "active" : ""}`}
            onClick={() => setPage("composer")}
          >
            Composer
          </button>
          <button
            type="button"
            className={`nav-link ${page === "commandes" ? "active" : ""}`}
            onClick={() => setPage("commandes")}
          >
            Mes commandes
          </button>
          <button
            type="button"
            className={`nav-link ${page === "admin" ? "active" : ""}`}
            onClick={() => setPage("admin")}
          >
            Admin
          </button>
        </nav>

        <div className="nav-right">
          <button
            type="button"
            className="cart-pill"
            onClick={() => setPage("panier")}
          >
            <BagIcon />
            <span>
              {cartTotal.toFixed(2)} {CURRENCY}
            </span>
            <span className="cart-badge">{cart.length}</span>
          </button>

          <button
            type="button"
            className="nav-login-btn"
            onClick={() => setIsConnected((prev) => !prev)}
          >
            <LoginIcon />
            <span>{isConnected ? "Mon compte" : "Se connecter"}</span>
          </button>
        </div>
      </header>

      <main className="main-content">
        {error && <p className="feedback-error center-error">{error}</p>}

        {page === "commandes" && (
          <MesCommandes
            orders={orders}
            isConnected={isConnected}
            onToggleFavorite={handleToggleFavorite}
            onReorder={handleReorder}
            onConnectClick={() => setIsConnected((prev) => !prev)}
            currency={CURRENCY}
          />
        )}

        {page === "panier" && (
          <Panier
            cart={cart}
            message={cartMessage}
            onBackToOrders={() => setPage("commandes")}
            onRemoveItem={handleRemoveCartItem}
            onClearCart={handleClearCart}
            currency={CURRENCY}
          />
        )}

        {page === "admin" && (
          <AdminOrders
            orders={adminOrders}
            onFilterStatus={fetchAdminByStatus}
            currency={CURRENCY}
          />
        )}

        {(page === "accueil" || page === "menu" || page === "composer") && (
          <section className="page-container">
            <div className="pp-card empty-card">
              <h2 className="card-heading">{page.toUpperCase()}</h2>
              <p className="muted-text">
                Emplacement prêt pour intégrer la page de l&apos;équipe.
              </p>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}