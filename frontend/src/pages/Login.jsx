import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import "./Login.css";

export default function Login({ t, onSuccess, onGoToRegister, successMessage }) {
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
      newError.email = t.lgEmailMissing;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newError.email = t.lgEmailInvalid;
    }
    if (!password) {
      newError.password = t.lgPwdMissing;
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
        <h1>{t.lgTitle}</h1>
        {successMessage && (
          <p className="auth-success" role="status">
            {successMessage}
          </p>
        )}

        <label htmlFor="email">{t.lgEmail}</label>
        <input
          type="email"
          id="email"
          name="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        {error.email && <p className="error">{error.email}</p>}

        <label htmlFor="password">{t.lgPwd}</label>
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
          {loading ? t.lgBusy : t.lgSubmit}
        </button>

        <p className="muted center">
          {t.lgNoAccount}{" "}
          <button type="button" className="auth-link-btn" onClick={onGoToRegister}>
            {t.lgCreate}
          </button>
        </p>
      </form>
    </main>
  );
}