import { useEffect, useState } from "react";
import MesCommandes from "./pages/MesCommandes";
import CartPage from "./pages/CartPage";
import AdminOrders from "./pages/AdminOrders";
import MenuPage from "./pages/MenuPage";
import PizzaDetailsPage from "./pages/PizzaDetailsPage";
import ComposerPage from "./pages/ComposerPage";
import CartService from "./cartService";

const API_URL = "http://localhost:8080/api/orders";
const CURRENCY = "DT";
const USER_ID = 1;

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
  const [page, setPage] = useState("menu");
  const [selectedPizzaId, setSelectedPizzaId] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  const [orders, setOrders] = useState([]);
  const [adminOrders, setAdminOrders] = useState([]);
  const [cart, setCart] = useState({ items: [], total: 0 });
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
      const data = await CartService.getCart(USER_ID);
      setCart(data);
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
    try {
      const res = await fetch(`${API_URL}/${encodeURIComponent(code)}/reorder`, {
        method: "POST",
      });
      if (!res.ok) throw new Error();
      await fetchCart();
      setPage("panier");
    } catch {
      setError("Erreur lors de l'ajout au panier.");
    }
  };

  const handleOrderConfirmed = async () => {
    await fetchOrders();
    await fetchCart();
    setPage("commandes");
  };

  const cartItems = cart?.items || [];
  const cartTotal = Number(cart?.total || 0);
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="app-shell">
      <header className="navbar">
        <button
          type="button"
          className="brand-logo"
          onClick={() => setPage("menu")}
        >
          PIZZA PETE&apos;S <span className="brand-dot">.</span>
        </button>

        <nav className="nav-links">
          <button
            type="button"
            className={`nav-link ${page === "accueil" || page === "menu" ? "active" : ""}`}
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
            <span className="cart-badge">{cartCount}</span>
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

        {(page === "accueil" || page === "menu") && (
          <MenuPage
            userId={USER_ID}
            currency={CURRENCY}
            onCartUpdated={fetchCart}
            onSelectPizzaDetails={(id) => {
              setSelectedPizzaId(id);
              setPage("details");
            }}
            onCustomizePizza={(id) => {
              setSelectedPizzaId(id);
              setPage("composer");
            }}
          />
        )}

        {page === "details" && (
          <PizzaDetailsPage
            pizzaId={selectedPizzaId}
            currency={CURRENCY}
            onBackToMenu={() => setPage("menu")}
            onCustomizePizza={(id) => {
              setSelectedPizzaId(id);
              setPage("composer");
            }}
          />
        )}

        {page === "composer" && (
          <ComposerPage
            userId={USER_ID}
            currency={CURRENCY}
            initialPizzaId={selectedPizzaId}
            onCartUpdated={fetchCart}
            onGoToCart={() => setPage("panier")}
          />
        )}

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
          <CartPage
            userId={USER_ID}
            cart={cart}
            onCartUpdated={fetchCart}
            onBackToComposer={() => setPage("composer")}
            onOrderConfirmed={handleOrderConfirmed}
          />
        )}

        {page === "admin" && (
          <AdminOrders
            orders={adminOrders}
            onFilterStatus={fetchAdminByStatus}
            currency={CURRENCY}
          />
        )}
      </main>
    </div>
  );
}