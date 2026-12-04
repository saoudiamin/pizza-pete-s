import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import "./Login.css";

export default function Login({ onSuccess, onGoToRegister, successMessage }) {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError("");

    const newError = {};
    if (!email.trim()) {
      newError.email = "Veuillez introduire votre email";
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newError.email = "Email invalide";
    }
    if (!password) {
      newError.password = "Veuillez introduire votre mot de passe";
    }

    setError(newError);
    if (Object.keys(newError).length === 0) {
      setLoading(true);
      try {
        const user = await login(email, password);
        onSuccess(user);
      } catch (err) {
        setServerError(err.message);
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit} noValidate>
        <h1>Connexion</h1>
        {successMessage && (
          <p className="auth-success" role="status">
            {successMessage}
          </p>
        )}

        <label htmlFor="email">Email :</label>
        <input
          type="email"
          id="email"
          name="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        {error.email && <p className="error">{error.email}</p>}

        <label htmlFor="password">Mot de passe :</label>
        <input
          type="password"
          id="password"
          name="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error.password && <p className="error">{error.password}</p>}

        {serverError && <p className="error" role="alert">{serverError}</p>}

        <button type="submit" className="auth-submit" disabled={loading}>
          {loading ? "Connexion…" : "Se connecter"}
        </button>

        <p className="muted center">
          Pas de compte ?{" "}
          <button type="button" className="auth-link-btn" onClick={onGoToRegister}>
            Créer un compte
          </button>
        </p>
      </form>
    </main>
  );
}