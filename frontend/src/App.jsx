
import { useEffect, useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext.jsx";
import { getToken } from "./services/api.jsx";
import { TRANSLATIONS } from "./i18n.js";
import "./navbarControls.css";

import MesCommandes from "./pages/MesCommandes";
import CartPage from "./pages/CartPage";
import AdminOrders from "./pages/AdminOrders";
import AdminCatalogue from "./pages/AdminCatalogue";
import AdminJackpot from "./pages/AdminJackpot";
import JackpotPage from "./pages/JackpotPage";
import MenuPage from "./pages/MenuPage";
import PizzaDetailsPage from "./pages/PizzaDetailsPage";
import ComposerPage from "./pages/ComposerPage";
import Profile from "./pages/Profile.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import CartService from "./cartService";

// NOUVEAUX IMPORTS
import Home from "./pages/Home/Home.jsx";
import Footer from "./components/Footer/Footer.jsx";

const API_URL = "http://localhost:8080/api/orders";
const USERS_API = "http://localhost:8080/api/users";
const CURRENCY = "DT";

function BagIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <path d="M16 10a4 4 0 0 1-8 0" />
    </svg>
  );
}

function LoginIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
      <polyline points="10 17 15 12 10 7" />
      <line x1="15" y1="12" x2="3" y2="12" />
    </svg>
  );
}

function DefaultAvatarIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

function AppContent() {
  const { user, logout } = useAuth();
  const isConnected = Boolean(user);
  const currentUserId = user?.id || 1;

  // ACCUEIL COMME PAGE INITIALE
  const [page, setPage] = useState("accueil");

  const [selectedPizzaId, setSelectedPizzaId] = useState(null);
  const [loginNotice, setLoginNotice] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");

  const [theme, setTheme] = useState(() => localStorage.getItem("pp_theme") || "light");
  const [lang, setLang] = useState(() => localStorage.getItem("pp_lang") || "fr");

  const t = TRANSLATIONS[lang] || TRANSLATIONS.fr;

  const [orders, setOrders] = useState([]);
  const [adminOrders, setAdminOrders] = useState([]);
  const [cart, setCart] = useState({ items: [], total: 0 });
  const [error, setError] = useState("");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("pp_theme", theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute("lang", lang);
    document.documentElement.setAttribute("dir", lang === "ar" ? "rtl" : "ltr");
    localStorage.setItem("pp_lang", lang);
  }, [lang]);

  const authHeaders = () => {
    const token = getToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  useEffect(() => {
    if (!isConnected || !user?.id || !getToken()) {
      setAvatarUrl("");
      return;
    }

    fetch(`${USERS_API}/${user.id}`, { headers: authHeaders() })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.avatarUrl) setAvatarUrl(data.avatarUrl);
      })
      .catch(() => {});
  }, [isConnected, user?.id]);

  const fetchOrders = async () => {
    if (!isConnected || !getToken()) {
      setOrders([]);
      setAdminOrders([]);
      return;
    }

    try {
      const res = await fetch(API_URL, { headers: authHeaders() });

      if (res.ok) {
        const data = await res.json();
        setOrders(data);
        setAdminOrders(data);
      }
    } catch {
      setError("errServer");
    }
  };

  const fetchCart = async () => {
    if (!isConnected || !getToken()) {
      setCart({ items: [], total: 0 });
      return;
    }

    try {
      const data = await CartService.getCart(currentUserId);
      setCart(data);
    } catch {
      // Silencieux
    }
  };

  const fetchAdminByStatus = async (status) => {
    if (!isConnected || !getToken()) return;

    try {
      const url = status === "ALL" ? API_URL : `${API_URL}?status=${status}`;
      const res = await fetch(url, { headers: authHeaders() });

      if (res.ok) setAdminOrders(await res.json());
    } catch {
      setError("errFilter");
    }
  };

  const handleChangeOrderStatus = async (orderCode, status) => {
    try {
      const response = await fetch(
        `http://localhost:8080/api/admin/orders/${encodeURIComponent(orderCode)}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            ...authHeaders(),
          },
          body: JSON.stringify({ status }),
        }
      );

      if (!response.ok) {
        const responseText = await response.text();
        let message = responseText;

        try {
          const data = JSON.parse(responseText);
          message = data.message || data.detail || data.error || responseText;
        } catch {
          // Réponse non JSON
        }

        throw new Error(message || `Erreur HTTP ${response.status}`);
      }

      await fetchAdminByStatus("ALL");
      await fetchOrders();
    } catch (error) {
      console.error("Erreur changement statut :", error);
      alert(error.message || "Erreur lors du changement de statut.");
    }
  };

  useEffect(() => {
    fetchOrders();
    fetchCart();
  }, [currentUserId, isConnected]);

  useEffect(() => {
    if (!isConnected || user?.role === "ADMIN") {
      return;
    }

    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        fetchOrders();
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [isConnected, currentUserId, user?.role]);

  const handleToggleFavorite = async (code) => {
    try {
      const res = await fetch(`${API_URL}/${encodeURIComponent(code)}/favorite`, {
        method: "PATCH",
        headers: authHeaders(),
      });

      if (!res.ok) return;

      const updated = await res.json();

      setOrders((prev) =>
        prev.map((o) => (o.orderCode === code ? updated : o))
      );
    } catch {
      setError("errFavorite");
    }
  };

  const handleReorder = async (code) => {
    setError("");

    try {
      const res = await fetch(`${API_URL}/${encodeURIComponent(code)}/reorder`, {
        method: "POST",
        headers: authHeaders(),
      });

      if (!res.ok) throw new Error();

      await fetchCart();
      setPage("panier");
    } catch {
      setError("errReorder");
    }
  };

  const handleOrderConfirmed = async () => {
    await fetchOrders();
    await fetchCart();
    setPage("commandes");
  };

  const handleLogout = () => {
    if (logout) logout();

    const savedTheme = localStorage.getItem("pp_theme");
    const savedLang = localStorage.getItem("pp_lang");

    localStorage.clear();

    if (savedTheme) localStorage.setItem("pp_theme", savedTheme);
    if (savedLang) localStorage.setItem("pp_lang", savedLang);

    setAvatarUrl("");
    setOrders([]);
    setAdminOrders([]);
    setPage("menu");

    window.location.reload();
  };

  const cartItems = cart?.items || [];
  const cartTotal = Number(cart?.total || 0);
  const cartCount = cartItems.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const currentAvatar = avatarUrl || user?.avatarUrl || "";

  return (
    <div className="app-shell">
      <header className="navbar">

        <button
          type="button"
          className="brand-logo"
          onClick={() => setPage("accueil")}
        >
          PIZZA PETE&apos;S <span className="brand-dot">.</span>
        </button>

        <nav className="nav-links">

          {/* ACCUEIL */}
          <button
            type="button"
            className={`nav-link ${page === "accueil" ? "active" : ""}`}
            onClick={() => setPage("accueil")}
          >
            {t.home || "Accueil"}
          </button>

          {/* MENU */}
          <button
            type="button"
            className={`nav-link ${page === "menu" ? "active" : ""}`}
            onClick={() => setPage("menu")}
          >
            {t.menu}
          </button>

          <button
            type="button"
            className={`nav-link ${page === "composer" ? "active" : ""}`}
            onClick={() => setPage("composer")}
          >
            {t.composer}
          </button>

          <button
            type="button"
            className={`nav-link ${page === "commandes" ? "active" : ""}`}
            onClick={() => setPage("commandes")}
          >
            {t.orders}
          </button>

          <button
            type="button"
            className={`nav-link ${page === "jackpot" ? "active" : ""}`}
            onClick={() => setPage("jackpot")}
          >
            {t.jackpot}
          </button>

          {user?.role === "ADMIN" && (
            <>
              <button
                type="button"
                className={`nav-link ${page === "admin" ? "active" : ""}`}
                onClick={() => setPage("admin")}
              >
                {t.admin}
              </button>

              <button
                type="button"
                className={`nav-link ${page === "adminCatalogue" ? "active" : ""}`}
                onClick={() => setPage("adminCatalogue")}
              >
                {t.adminCatalogue}
              </button>

              <button
                type="button"
                className={`nav-link ${page === "adminJackpot" ? "active" : ""}`}
                onClick={() => setPage("adminJackpot")}
              >
                {t.adminJackpot}
              </button>
            </>
          )}
        </nav>

        <div className="nav-right">

          <div className="lang-pill-group" role="group" aria-label={t.langLabel}>
            {["fr", "en", "ar"].map((code) => (
              <button
                key={code}
                type="button"
                className={`lang-pill-btn ${lang === code ? "active" : ""}`}
                onClick={() => setLang(code)}
              >
                {code.toUpperCase()}
              </button>
            ))}
          </div>

          <button
            type="button"
            className={`theme-switch ${theme === "dark" ? "dark" : ""}`}
            onClick={() =>
              setTheme((prev) => (prev === "light" ? "dark" : "light"))
            }
            title={theme === "light" ? t.themeDark : t.themeLight}
            aria-label={t.themeSwitch}
          >
            <span className="theme-switch-icon">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
              </svg>
            </span>

            <span className="theme-switch-icon">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            </span>

            <span className="theme-switch-thumb" />
          </button>

          <button
            type="button"
            className="cart-pill"
            onClick={() => setPage("panier")}
          >
            <BagIcon />
            <span>{cartTotal.toFixed(2)} {CURRENCY}</span>
            <span className="cart-badge">{cartCount}</span>
          </button>

          {isConnected ? (
            <>
              <button
                type="button"
                className="nav-avatar-btn"
                onClick={() => setPage("profile")}
                title={t.profile}
              >
                <span className="nav-avatar-circle">
                  {currentAvatar ? (
                    <img src={currentAvatar} alt={user.prenom || "Profil"} />
                  ) : (
                    <DefaultAvatarIcon />
                  )}
                </span>

                <span>{user.prenom || t.profile}</span>
              </button>

              <button
                type="button"
                className="nav-logout-icon"
                onClick={handleLogout}
                title={t.logout}
              >
                <LoginIcon />
              </button>
            </>
          ) : (
            <button
              type="button"
              className="nav-login-btn"
              onClick={() => setPage("login")}
            >
              <LoginIcon />
              <span>{t.login}</span>
            </button>
          )}
        </div>
      </header>

      <main className="main-content">
        {error && (
          <p className="feedback-error center-error">
            {t[error] || error}
          </p>
        )}

        {/* NOUVELLE PAGE D'ACCUEIL */}
        {page === "accueil" && (
          <Home
            t={t}
            onGoToComposer={() => setPage("composer")}
            onGoToMenu={() => setPage("menu")}
          />
        )}

        {/* PAGE MENU EXISTANTE */}
        {page === "menu" && (
          <MenuPage
            t={t}
            userId={currentUserId}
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
            t={t}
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
            t={t}
            userId={currentUserId}
            currency={CURRENCY}
            initialPizzaId={selectedPizzaId}
            onCartUpdated={fetchCart}
            onGoToCart={() => setPage("panier")}
          />
        )}

        {page === "commandes" && (
          <MesCommandes
            t={t}
            orders={orders}
            isConnected={isConnected}
            userRole={user?.role}
            onToggleFavorite={handleToggleFavorite}
            onReorder={handleReorder}
            onConnectClick={() => setPage("login")}
            currency={CURRENCY}
          />
        )}

        {page === "profile" && (
          <Profile
            t={t}
            onConnectClick={() => setPage("login")}
            onAvatarUpdated={setAvatarUrl}
          />
        )}

        {page === "panier" && (
          <CartPage
            t={t}
            userId={currentUserId}
            cart={cart}
            isConnected={isConnected}
            onRequireLogin={() => {
              setLoginNotice(t.loginRequired);
              setPage("login");
            }}
            onCartUpdated={fetchCart}
            onBackToComposer={() => setPage("composer")}
            onOrderConfirmed={handleOrderConfirmed}
          />
        )}

        {page === "admin" && (
          <AdminOrders
            t={t}
            orders={adminOrders}
            onFilterStatus={fetchAdminByStatus}
            onChangeStatus={handleChangeOrderStatus}
            currency={CURRENCY}
          />
        )}

        {page === "adminCatalogue" && user?.role === "ADMIN" && (
          <AdminCatalogue t={t} />
        )}

        {page === "adminJackpot" && user?.role === "ADMIN" && (
          <AdminJackpot t={t} lang={lang} />
        )}

        {page === "jackpot" && (
          <JackpotPage
            t={t}
            isConnected={isConnected}
            onConnectClick={() => setPage("login")}
            onCartUpdated={fetchCart}
            onGoToCart={() => setPage("panier")}
          />
        )}

        {page === "login" && (
          <Login
            t={t}
            successMessage={loginNotice}
            onSuccess={(loggedUser) => {
              setLoginNotice("");
              setPage(loggedUser?.role === "ADMIN" ? "admin" : "menu");
            }}
            onGoToRegister={() => {
              setLoginNotice("");
              setPage("register");
            }}
          />
        )}

        {page === "register" && (
          <Register
            t={t}
            onSuccess={() => {
              setLoginNotice(t.accountCreated);
              setPage("login");
            }}
            onGoToLogin={() => {
              setLoginNotice("");
              setPage("login");
            }}
          />
        )}
      </main>

      {/* FOOTER COMMUN À TOUTES LES PAGES */}
      <Footer onNavigate={setPage} t={t} />

    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
