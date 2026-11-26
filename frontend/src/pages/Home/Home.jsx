import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import useAuth from "../../context/Authentification/UseAuth.jsx";
import { getPizzas } from "../../services/pizzaService.jsx";

import styles from "./Home.module.css";

function formatPrix(prix) {
  return `${Number(prix).toFixed(3).replace(".", ",")} DT`;
}

export default function Home() {
  const { user } = useAuth();
  const [pizzas, setPizzas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getPizzas()
      .then(setPizzas)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="home">
      <section className="hero">
        <div className="hero-text">
          <h1>Votre pizza, <span>à votre façon.</span></h1>
          <p>
            Choisissez la taille, la pâte et vos garnitures préférées, ou laissez-vous
            surprendre. Commandez en quelques clics.
          </p>
          <div className="hero-cta">
            <a href="#menu" className="btn btn-primary btn-lg">Découvrir le menu</a>
            {!user && (
              <Link to="/register" className="btn btn-outline btn-lg">Créer un compte</Link>
            )}
          </div>
        </div>
      </section>

      <section id="menu" className="menu-panel">
        <header className="menu-head">
          <h2>Notre menu</h2>
          <p>Nos pizzas, préparées à la commande.</p>
        </header>

        {loading ? (
          <p className="menu-msg">Chargement du menu…</p>
        ) : error ? (
          <p className="menu-msg menu-error">{error}</p>
        ) : pizzas.length === 0 ? (
          <p className="menu-msg">Aucune pizza disponible pour le moment.</p>
        ) : (
          <div className="menu-grid">
            {pizzas.map((p) => (
              <article key={p.id} className="pizza-card">
                {p.imageUrl ? (
                  <img src={p.imageUrl} alt={p.nom} className="pizza-img" />
                ) : (
                  <div className="pizza-img pizza-img-vide" aria-hidden="true">🍕</div>
                )}
                <div className="pizza-body">
                  <div className="pizza-top">
                    <h3>{p.nom}</h3>
                    <span className="pizza-prix">{formatPrix(p.prixBase)}</span>
                  </div>
                  <p className="pizza-desc">{p.description}</p>
                  {p.garnitures && p.garnitures.length > 0 && (
                    <ul className="pizza-tags">
                      {p.garnitures.map((g) => <li key={g}>{g}</li>)}
                    </ul>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}