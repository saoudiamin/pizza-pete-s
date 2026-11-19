import { lazy, Suspense } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

// Chargé à la demande : three.js n'alourdit pas le reste du site
const Pizza3D = lazy(() => import("../components/Pizza3D.jsx"));

export default function Home() {
  const { user } = useAuth();

  return (
    <main>
      <section className="hero">
        <div className="hero-text">
          <h1>Votre pizza, <span>à votre façon.</span></h1>
          <p>
            Choisissez la taille, la pâte et vos garnitures préférées, ou laissez-vous
            surprendre. Commandez en quelques clics.
          </p>
          <div className="hero-cta">
            {!user && (
              <Link to="/register" className="btn btn-primary btn-lg">
                Créer un compte
              </Link>
            )}
          </div>
        </div>
        <div className="hero-visual">
          <Suspense fallback={<div className="pizza3d pizza3d-fallback" aria-hidden="true">🍕</div>}>
            <Pizza3D />
          </Suspense>
        </div>
      </section>

    </main>
  );
}
