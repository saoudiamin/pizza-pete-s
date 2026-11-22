import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import "./Login.css";

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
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
        // Redirection selon le rôle : l'admin vers son espace, le client vers l'accueil
        navigate(user.role === "ADMIN" ? "/admin" : "/", { replace: true });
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

        <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
          {loading ? "Connexion…" : "Se connecter"}
        </button>

        <p className="muted center">
          Pas de compte ? <Link to="/register">Créer un compte</Link>
        </p>
      </form>
    </main>
  );
}

export default Login;
