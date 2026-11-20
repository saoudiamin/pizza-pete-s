import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { validateRegister } from "../services/authService.jsx";
import "./Register.css";

const EMPTY = { prenom: "", nom: "", telephone: "", email: "", password: "", confirm: "" };

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: undefined });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setServerError("");

    const v = validateRegister(form);
    setErrors(v);
    if (Object.keys(v).length) return;

    setLoading(true);
    try {
      await register(form);
      navigate("/", { replace: true });
    } catch (err) {
      if (err.fieldErrors) setErrors(err.fieldErrors); // erreurs champ par champ renvoyées par l'API
      setServerError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const field = (name, label, props = {}) => (
    <>
      <label htmlFor={name}>{label}</label>
      <input
        id={name} name={name} value={form[name]} onChange={onChange}
        aria-invalid={!!errors[name]} {...props}
      />
      {errors[name] && <p className="error">{errors[name]}</p>}
    </>
  );

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={onSubmit} noValidate>
        <h1>Créer un compte</h1>
        <p className="muted">Devenez client pour commander et personnaliser vos pizzas.</p>

        <div className="two-cols">
          <div>{field("prenom", "Prénom", { autoComplete: "given-name" })}</div>
          <div>{field("nom", "Nom", { autoComplete: "family-name" })}</div>
        </div>

        {field("telephone", "Téléphone", {
          type: "tel", autoComplete: "tel", placeholder: "22 123 456",
        })}
        {field("email", "Email", { type: "email", autoComplete: "email" })}
        {field("password", "Mot de passe", { type: "password", autoComplete: "new-password" })}
        {field("confirm", "Confirmer le mot de passe", {
          type: "password", autoComplete: "new-password",
        })}

        {serverError && <p className="error" role="alert">{serverError}</p>}

        <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
          {loading ? "Création…" : "Créer mon compte"}
        </button>

        <p className="muted center">
          Déjà un compte ? <Link to="/login">Se connecter</Link>
        </p>
      </form>
    </main>
  );
}
