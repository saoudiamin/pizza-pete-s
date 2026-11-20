import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import "./Header.css";

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const onLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="header">
      <Link to="/" className="brand">
        <span aria-hidden="true">🍕</span> Pizza Pete's
      </Link>

      <nav className="nav" aria-label="Navigation principale">
        <NavLink to="/" end>Accueil</NavLink>
        <a href="/#menu">Menu</a>
      </nav>

      <div className="header-actions">
        {user ? (
          <>
            <span className="hello">Bonjour, {user.prenom}</span>
            <button className="btn btn-outline" onClick={onLogout}>
              Se déconnecter
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn-outline">Se connecter</Link>
            <Link to="/register" className="btn btn-primary">Créer un compte</Link>
          </>
        )}
      </div>
    </header>
  );
}
