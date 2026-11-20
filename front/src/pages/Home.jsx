import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Home() {
  const { user } = useAuth();

  // Les pizzas viendront de l'API (ajoutées par l'administrateur : nom, description, prix, image)
  const pizzas = [];

  return (
    <main className="home-page">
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

      <section id="menu" className="section menu-panel">
        <h2>Notre menu</h2>
        {pizzas.length === 0 ? (
          <p className="section-sub">Aucune pizza disponible pour le moment.</p>
        ) : (
          <div className="grid">
            {pizzas.map((p) => (
              <article key={p.id} className="card">
                {p.image && <img src={p.image} alt={p.nom} className="card-img" />}
                <h3>{p.nom}</h3>
                <p>{p.description}</p>
                <strong>{p.prix} DT</strong>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
