export default function ProfileSummary({ user, onEdit }) {
  return (
    <section className="profile-summary">
      <h2>Informations personnelles</h2>

      <div className="profile-info">
        <p><strong>Prénom :</strong> {user.prenom}</p>
        <p><strong>Nom :</strong> {user.nom}</p>
        <p><strong>Email :</strong> {user.email}</p>
        <p><strong>Téléphone :</strong> {user.telephone}</p>
        <p><strong>Adresse :</strong> {user.adresse}</p>
      </div>

      <button type="button" onClick={onEdit}>
        Modifier mon profil
      </button>
    </section>
  );
}