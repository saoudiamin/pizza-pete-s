import React from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useCartSummary } from '../../hooks/useCartSummary';
import { formatPrix } from '../../utils/format';

const PAGES_EQUIPE = ['Mes commandes'];

export default function Layout() {
  const { count, total } = useCartSummary();

  return (
    <>
      <header className="header">
        <Link to="/" className="logo">PIZZA PETE'S<span>.</span></Link>
        <nav className="nav">
          <NavLink to="/" end>Menu</NavLink>
          <NavLink to="/composer">Personnaliser</NavLink>
          {PAGES_EQUIPE.map((nom) => (
            <span key={nom} className="nav-soon" title="Page d'un coéquipier">{nom}</span>
          ))}
        </nav>
        <div className="header-right">
          <span className="cart" title="Page du panier : équipe (PP-57)">
            🛒 {formatPrix(total)}
            {count > 0 && <span className="badge">{count}</span>}
          </span>
          <span className="login">Se connecter</span>
        </div>
      </header>

      <main className="container">
        <Outlet />
      </main>
    </>
  );
}
