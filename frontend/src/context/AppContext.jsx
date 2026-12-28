import { createContext, useContext, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";
import { getToken } from "../services/api.jsx";
import { TRANSLATIONS } from "../i18n.js";
import CartService from "../cartService";

const API_URL = "http://localhost:8080/api/orders";
const USERS_API = "http://localhost:8080/api/users";
export const CURRENCY = "DT";

// Correspondance nom de page -> URL
export const PATHS = {
  accueil: "/",
  menu: "/menu",
  composer: "/composer",
  commandes: "/orders",
  panier: "/cart",
  jackpot: "/jackpot",
  profile: "/profile",
  login: "/login",
  register: "/register",
  admin: "/admin",
  adminCatalogue: "/admin/catalogue",
  adminJackpot: "/admin/jackpot",
};

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isConnected = Boolean(user);
  const currentUserId = user?.id || 1;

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

  const goTo = (page) => navigate(PATHS[page] || "/");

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
    // Le panier est personnel : sans connexion, il reste vide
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

  useEffect(() => {
    fetchOrders();
    fetchCart();
  }, [currentUserId, isConnected]);

  const handleChangeStatus = async (code, status) => {
    setError("");
    try {
      const res = await fetch(`${API_URL}/${encodeURIComponent(code)}/status`, {
        method: "PATCH",
        headers: { ...authHeaders(), "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error();
      const updated = await res.json();
      setAdminOrders((prev) => prev.map((o) => (o.orderCode === code ? updated : o)));
      setOrders((prev) => prev.map((o) => (o.orderCode === code ? updated : o)));
    } catch {
      setError("errServer");
    }
  };

  // Le client voit les changements de statut faits par l'admin (rafraichissement toutes les 5 s)
  const onOrdersPage = pathname === PATHS.commandes;
  useEffect(() => {
    if (!isConnected || !getToken() || !onOrdersPage) return undefined;
    const timer = setInterval(async () => {
      try {
        const res = await fetch(API_URL, { headers: authHeaders() });
        if (res.ok) setOrders(await res.json());
      } catch {
        // silencieux
      }
    }, 5000);
    return () => clearInterval(timer);
  }, [isConnected, onOrdersPage]);

  const handleToggleFavorite = async (code) => {
    try {
      const res = await fetch(`${API_URL}/${encodeURIComponent(code)}/favorite`, {
        method: "PATCH",
        headers: authHeaders(),
      });
      if (!res.ok) return;
      const updated = await res.json();
      setOrders((prev) => prev.map((o) => (o.orderCode === code ? updated : o)));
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
      goTo("panier");
    } catch {
      setError("errReorder");
    }
  };

  const handleOrderConfirmed = async () => {
    await fetchOrders();
    await fetchCart();
    goTo("commandes");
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
    navigate(PATHS.menu);
    window.location.reload();
  };

  const value = {
    user,
    isConnected,
    currentUserId,
    t,
    lang,
    setLang,
    theme,
    setTheme,
    orders,
    adminOrders,
    cart,
    error,
    avatarUrl,
    setAvatarUrl,
    loginNotice,
    setLoginNotice,
    selectedPizzaId,
    setSelectedPizzaId,
    goTo,
    fetchCart,
    fetchAdminByStatus,
    handleChangeStatus,
    handleToggleFavorite,
    handleReorder,
    handleOrderConfirmed,
    handleLogout,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  return useContext(AppContext);
}