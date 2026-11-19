import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { validateLogin } from "../services/authService.jsx";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ identifier: "", password: "" });
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const problem = validateLogin(form);
    if (problem) {
      setError(problem);
      return;
    }

    setLoading(true);
    try {
      await login(form.identifier, form.password);
      navigate("/", { replace: true }); // plus tard : /espace-client ou /admin selon le rôle
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={onSubmit} noValidate>
        <h1>Connexion</h1>
        <p className="muted">Accédez à votre espace personnel.</p>

        <label htmlFor="identifier">Email ou téléphone</label>
        <input
          id="identifier" name="identifier" autoComplete="username"
          value={form.identifier} onChange={onChange}
        />

        <label htmlFor="password">Mot de passe</label>
        <div className="pwd">
          <input
            id="password" name="password" autoComplete="current-password"
            type={showPwd ? "text" : "password"}
            value={form.password} onChange={onChange}
          />
          <button type="button" className="link-btn" onClick={() => setShowPwd((v) => !v)}>
            {showPwd ? "Masquer" : "Afficher"}
          </button>
        </div>

        {error && <p className="error" role="alert">{error}</p>}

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
