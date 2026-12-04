import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import "./Register.css";

const initialForm = {
  prenom: "",
  nom: "",
  email: "",
  telephone: "",
  password: "",
  confirmPassword: "",
};

export default function Register({ onSuccess, onGoToLogin }) {
  const { register } = useAuth();
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }
    if (form.password.length < 6) {
      setError("Le mot de passe doit contenir au moins 6 caractères.");
      return;
    }

    setLoading(true);
    try {
      await register(form);
      onSuccess();
    } catch (err) {
      setError(err.message || "Impossible de créer le compte.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <h1>Créer un compte</h1>
        <p className="muted">Rejoignez Pizza Pete&apos;s pour commander vos pizzas préférées.</p>

        <form onSubmit={handleSubmit}>
          <div className="two-cols">
            <div>
              <label htmlFor="prenom">Prénom</label>
              <input id="prenom" name="prenom" value={form.prenom} onChange={handleChange}
                autoComplete="given-name" maxLength={100} required />
            </div>
            <div>
              <label htmlFor="nom">Nom</label>
              <input id="nom" name="nom" value={form.nom} onChange={handleChange}
                autoComplete="family-name" maxLength={100} required />
            </div>
          </div>

          <label htmlFor="email">Adresse e-mail</label>
          <input id="email" name="email" type="email" value={form.email} onChange={handleChange}
            placeholder="exemple@email.com" autoComplete="email" maxLength={254} required />

          <label htmlFor="telephone">Téléphone</label>
          <input id="telephone" name="telephone" type="tel" value={form.telephone} onChange={handleChange}
            placeholder="22 123 456" autoComplete="tel" maxLength={20} required />

          <label htmlFor="password">Mot de passe</label>
          <input id="password" name="password" type="password" value={form.password} onChange={handleChange}
            autoComplete="new-password" minLength={6} maxLength={72} required />

          <label htmlFor="confirmPassword">Confirmer le mot de passe</label>
          <input id="confirmPassword" name="confirmPassword" type="password" value={form.confirmPassword}
            onChange={handleChange} autoComplete="new-password" minLength={6} maxLength={72} required />

          {error && <p className="error" role="alert">{error}</p>}

          <button className="auth-submit" type="submit" disabled={loading}>
            {loading ? "Création du compte..." : "Créer mon compte"}
          </button>
        </form>

        <p className="center muted">
          Vous possédez déjà un compte ?{" "}
          <button type="button" className="auth-link-btn" onClick={onGoToLogin}>
            Se connecter
          </button>
        </p>
      </section>
    </main>
  );
}