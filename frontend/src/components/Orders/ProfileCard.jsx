
import { Link } from "react-router-dom";
import styles from "./ProfileCard.module.css";

export default function ProfileCard({ user }) {
  const prenom = user?.prenom || "";
  const nom = user?.nom || "";

  const initials =
    `${prenom.charAt(0)}${nom.charAt(0)}`.toUpperCase();

  return (
    <aside className={styles.profileCard}>

      <h2>MON PROFIL</h2>

      <div className={styles.profileInfo}>

        <div className={styles.avatar}>
          {initials || "U"}
        </div>

        <div>
          <p className={styles.profileName}>
            {prenom} {nom}
          </p>

          <p className={styles.profileEmail}>
            {user?.email || "Email non renseigné"}
          </p>
        </div>

      </div>

      <Link
        to="/profil"
        className={styles.profileButton}
      >
        ♙ VOIR ET MODIFIER MON PROFIL
      </Link>

    </aside>
  );
}
