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

export default function Register({ t, onSuccess, onGoToLogin }) {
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
      setError(t.rgMismatch);
      return;
    }
    if (form.password.length < 6) {
      setError(t.rgShort);
      return;
    }

    setLoading(true);
    try {
      await register(form);
      onSuccess();
    } catch (err) {
      setError(err.message || t.rgFail);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <h1>{t.rgTitle}</h1>
        <p className="muted">{t.rgIntro}</p>

        <form onSubmit={handleSubmit}>
          <div className="two-cols">
            <div>
              <label htmlFor="prenom">{t.rgFirst}</label>
              <input id="prenom" name="prenom" value={form.prenom} onChange={handleChange}
                autoComplete="given-name" maxLength={100} required />
            </div>
            <div>
              <label htmlFor="nom">{t.rgLast}</label>
              <input id="nom" name="nom" value={form.nom} onChange={handleChange}
                autoComplete="family-name" maxLength={100} required />
            </div>
          </div>

          <label htmlFor="email">{t.rgEmail}</label>
          <input id="email" name="email" type="email" value={form.email} onChange={handleChange}
            placeholder="exemple@email.com" autoComplete="email" maxLength={254} required />

          <label htmlFor="telephone">{t.rgPhone}</label>
          <input id="telephone" name="telephone" type="tel" value={form.telephone} onChange={handleChange}
            placeholder="22 123 456" autoComplete="tel" maxLength={20} required />

          <label htmlFor="password">{t.rgPwd}</label>
          <input id="password" name="password" type="password" value={form.password} onChange={handleChange}
            autoComplete="new-password" minLength={6} maxLength={72} required />

          <label htmlFor="confirmPassword">{t.rgConfirm}</label>
          <input id="confirmPassword" name="confirmPassword" type="password" value={form.confirmPassword}
            onChange={handleChange} autoComplete="new-password" minLength={6} maxLength={72} required />

          {error && <p className="error" role="alert">{error}</p>}

          <button className="auth-submit" type="submit" disabled={loading}>
            {loading ? t.rgBusy : t.rgSubmit}
          </button>
        </form>

        <p className="center muted">
          {t.rgHave}{" "}
          <button type="button" className="auth-link-btn" onClick={onGoToLogin}>
            {t.rgLogin}
          </button>
        </p>
      </section>
    </main>
  );
}