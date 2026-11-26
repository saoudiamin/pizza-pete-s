
import { useState } from "react";
import useAuth from "../../context/Authentification/UseAuth.jsx";
import ProfileSummary from "../../components/Profile/ProfileSummary.jsx";
import ProfileForm from "../../components/Profile/ProfileForm.jsx";
import styles from "./Profile.module.css";

export default function Profile() {
  const { user } = useAuth();

  const [profile, setProfile] = useState(user || {});
  const [isEditing, setIsEditing] = useState(false);

  function handleEdit() {
    setIsEditing(true);
  }

  function handleCancel() {
    setIsEditing(false);
  }

  function handleSave(updatedProfile) {
    setProfile(updatedProfile);
    setIsEditing(false);
  }

  if (!user) {
    return (
      <main className={styles.profilePage}>
        <h1>Mon profil</h1>
        <p>Veuillez vous connecter pour consulter votre profil.</p>
      </main>
    );
  }

  return (
    <main className={styles.profilePage}>
      <div className={styles.profileHeader}>
        <h1>Mon profil</h1>
        <p>Consultez et gérez vos informations personnelles.</p>
      </div>

      <div className={styles.profileGrid}>
        <ProfileSummary
          user={profile}
          onEdit={handleEdit}
        />

        {isEditing && (
          <ProfileForm
            user={profile}
            onSave={handleSave}
            onCancel={handleCancel}
          />
        )}
      </div>
    </main>
  );
}
