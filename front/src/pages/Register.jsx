import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import "./Register.css";

const API_URL = "http://localhost:8080/api";

const initialForm = {
  prenom: "",
  nom: "",
  email: "",
  telephone: "",
  password: "",
  confirmPassword: ""
};

export default function Register() {
  const navigate = useNavigate();
  const { login } = useAuth();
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
    if (form.password.length < 8) {
      setError("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prenom: form.prenom,
          nom: form.nom,
          email: form.email,
          telephone: form.telephone,
          password: form.password
        })
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Impossible de créer le compte. Vérifiez les informations saisies.");
      }
      if (!data.token) {
        throw new Error("Le compte a été créé, mais le serveur n'a pas retourné de jeton de connexion.");
      }

      login(data);
      navigate("/");
    } catch (err) {
      setError(err.message || "Impossible de contacter le serveur.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <h1>Créer un compte</h1>
        <p className="muted">Rejoignez Pizza Pete's pour commander vos pizzas préférées.</p>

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
            placeholder="+33 6 12 34 56 78" autoComplete="tel" maxLength={20} required />

          <label htmlFor="password">Mot de passe</label>
          <input id="password" name="password" type="password" value={form.password} onChange={handleChange}
            autoComplete="new-password" minLength={8} maxLength={72} required />

          <label htmlFor="confirmPassword">Confirmer le mot de passe</label>
          <input id="confirmPassword" name="confirmPassword" type="password" value={form.confirmPassword}
            onChange={handleChange} autoComplete="new-password" minLength={8} maxLength={72} required />

          {error && <p className="error" role="alert">{error}</p>}

          <button className="auth-submit" type="submit" disabled={loading}>
            {loading ? "Création du compte..." : "Créer mon compte"}
          </button>
        </form>

        <p className="center muted">
          Vous possédez déjà un compte ?<br />
          <Link to="/login">Se connecter</Link>
        </p>
      </section>
    </main>
  );
}
