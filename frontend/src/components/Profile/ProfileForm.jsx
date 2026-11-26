
import { useState } from "react";

export default function ProfileForm({ user, onSave, onCancel }) {
  const [form, setForm] = useState({
    prenom: user.prenom || "",
    nom: user.nom || "",
    email: user.email || "",
    telephone: user.telephone || "",
    adresse: user.adresse || "",
  });

  function handleChange(e) {
    const { name, value } = e.target;

    setForm({
      ...form,
      [name]: value,
    });
  }

  function handleSubmit(e) {
    e.preventDefault();
    onSave(form);
  }

  return (
    <section className="profile-form">
      <h2>Modifier mon profil</h2>

      <form onSubmit={handleSubmit}>
        <label>Prénom</label>
        <input
          type="text"
          name="prenom"
          value={form.prenom}
          onChange={handleChange}
          required
        />

        <label>Nom</label>
        <input
          type="text"
          name="nom"
          value={form.nom}
          onChange={handleChange}
          required
        />

        <label>Email</label>
        <input
          type="email"
          name="email"
          value={form.email}
          onChange={handleChange}
          required
        />

        <label>Téléphone</label>
        <input
          type="tel"
          name="telephone"
          value={form.telephone}
          onChange={handleChange}
          required
        />

        <label>Adresse</label>
        <input
          type="text"
          name="adresse"
          value={form.adresse}
          onChange={handleChange}
        />

        <button type="submit">Enregistrer</button>

        <button type="button" onClick={onCancel}>
          Annuler
        </button>
      </form>
    </section>
  );
}
