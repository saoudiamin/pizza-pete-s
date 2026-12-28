import { useLocation } from "react-router-dom";
import { useApp, CURRENCY, PATHS } from "../../context/AppContext.jsx";
import { BagIcon, LoginIcon, DefaultAvatarIcon } from "./icons.jsx";

export default function Navbar() {
  const {
    user, isConnected, t, lang, setLang, theme, setTheme,
    cart, avatarUrl, goTo, handleLogout,
  } = useApp();
  const { pathname } = useLocation();

  const cartItems = cart?.items || [];
  const cartTotal = Number(cart?.total || 0);
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const currentAvatar = avatarUrl || user?.avatarUrl || "";

  const isActive = (page) =>
    page === "accueil" ? pathname === PATHS.accueil : pathname === PATHS[page];

  const NavButton = ({ page, label }) => (
    <button
      type="button"
      className={`nav-link ${isActive(page) ? "active" : ""}`}
      onClick={() => goTo(page)}
    >
      {label}
    </button>
  );

  return (
    <header className="navbar">
      <button type="button" className="brand-logo" onClick={() => goTo("accueil")}>
        PIZZA PETE&apos;S <span className="brand-dot">.</span>
      </button>

      <nav className="nav-links">
        <NavButton page="accueil" label={t.home || "Accueil"} />
        <NavButton page="menu" label={t.menu} />
        <NavButton page="composer" label={t.composer} />
        <NavButton page="commandes" label={t.orders} />
        <NavButton page="jackpot" label={t.jackpot} />
        {user?.role === "ADMIN" && (
          <>
            <NavButton page="admin" label={t.admin} />
            <NavButton page="adminCatalogue" label={t.adminCatalogue} />
            <NavButton page="adminJackpot" label={t.adminJackpot} />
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
          onClick={() => setTheme((prev) => (prev === "light" ? "dark" : "light"))}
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

        <button type="button" className="cart-pill" onClick={() => goTo("panier")}>
          <BagIcon />
          <span>{cartTotal.toFixed(2)} {CURRENCY}</span>
          <span className="cart-badge">{cartCount}</span>
        </button>

        {isConnected ? (
          <>
            <button type="button" className="nav-avatar-btn" onClick={() => goTo("profile")} title={t.profile}>
              <span className="nav-avatar-circle">
                {currentAvatar ? (
                  <img src={currentAvatar} alt={user.prenom || "Profil"} />
                ) : (
                  <DefaultAvatarIcon />
                )}
              </span>
              <span>{user.prenom || t.profile}</span>
            </button>
            <button type="button" className="nav-logout-icon" onClick={handleLogout} title={t.logout}>
              <LoginIcon />
            </button>
          </>
        ) : (
          <button type="button" className="nav-login-btn" onClick={() => goTo("login")}>
            <LoginIcon />
            <span>{t.login}</span>
          </button>
        )}
      </div>
    </header>
  );
}