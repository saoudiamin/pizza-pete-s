import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { getToken } from "../services/api.jsx";
import { feedbackText } from "../i18nPages";
import styles from "./Profile.module.css";

const USERS_API = "http://localhost:8080/api/users";

function DefaultAvatarIcon({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

export default function Profile({ t, onConnectClick, onAvatarUpdated }) {
  const { user } = useAuth();

  const [profile, setProfile] = useState({
    nom: user?.nom || "",
    prenom: user?.prenom || "",
    email: user?.email || "",
    telephone: user?.telephone || "",
    adresse: user?.adresse || "",
    ville: user?.ville || "",
    avatarUrl: user?.avatarUrl || "",
  });

  const [formData, setFormData] = useState(profile);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (!user?.id) return;
    let active = true;
    setLoading(true);

    fetch(`${USERS_API}/${user.id}`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error("pfLoadErr");
        return res.json();
      })
      .then((data) => {
        if (!active) return;
        const loaded = {
          nom: data.nom || "",
          prenom: data.prenom || "",
          email: data.email || "",
          telephone: data.telephone || "",
          adresse: data.adresse || "",
          ville: data.ville || "",
          avatarUrl: data.avatarUrl || "",
        };
        setProfile(loaded);
        setFormData(loaded);
        if (onAvatarUpdated) onAvatarUpdated(loaded.avatarUrl);
      })
      .catch((err) => {
        if (active) setFeedback({ type: "error", raw: err.message });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user?.id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setFeedback({ type: "error", key: "pfTooBig" });
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData((prev) => ({ ...prev, avatarUrl: reader.result }));
      setFeedback(null);
    };
    reader.readAsDataURL(file);
  };

  const handleEdit = () => {
    setFormData(profile);
    setFeedback(null);
    setIsEditing(true);
  };

  const handleCancel = () => {
    setFormData(profile);
    setIsEditing(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user?.id) return;

    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch(`${USERS_API}/${user.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify(formData),
      });

      if (!res.ok) throw new Error("pfUpdateErr");
      const updated = await res.json();

      setProfile(updated);
      setFormData(updated);
      setIsEditing(false);
      if (onAvatarUpdated) onAvatarUpdated(updated.avatarUrl || "");
      setFeedback({ type: "ok", key: "pfUpdated" });
    } catch (err) {
      setFeedback({ type: "error", raw: err.message });
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return (
      <main className={styles.profilePage}>
        <div className={styles.profileHeader}>
          <h1>{t.pfTitle}</h1>
          <p>{t.pfNeedLogin}</p>
          {onConnectClick && (
            <button
              type="button"
              className="btn-burgundy btn-pill"
              style={{ marginTop: "16px" }}
              onClick={onConnectClick}
            >
              {t.pfLogin}
            </button>
          )}
        </div>
      </main>
    );
  }

  return (
    <main className={styles.profilePage}>
      <div className={styles.profileHeader}>
        <h1>{t.pfTitle}</h1>
        <p>{t.pfSubtitle}</p>
      </div>

      {feedback && (
        <p
          className={feedback.type === "ok" ? "feedback-success" : "feedback-error"}
          style={{ maxWidth: "1250px", margin: "0 auto 20px" }}
        >
          {feedbackText(t, feedback)}
        </p>
      )}

      {loading ? (
        <p style={{ maxWidth: "1250px", margin: "0 auto" }}>{t.pfLoading}</p>
      ) : (
        <div className={styles.profileGrid}>
          {/* CARTE RÉSUMÉ */}
          <div className="profile-summary">
            <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "18px" }}>
              <div
                style={{
                  width: "74px",
                  height: "74px",
                  borderRadius: "50%",
                  background: "#981b2b",
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  overflow: "hidden",
                  flexShrink: 0,
                  border: "3px solid rgba(152, 27, 43, 0.25)",
                }}
              >
                {profile.avatarUrl ? (
                  <img src={profile.avatarUrl} alt="Avatar" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : (
                  <DefaultAvatarIcon size={32} />
                )}
              </div>
              <div>
                <h2 style={{ margin: 0 }}>{profile.prenom} {profile.nom}</h2>
                <span style={{ fontSize: "0.85rem", opacity: 0.7 }}>{profile.email}</span>
              </div>
            </div>

            <div className="profile-info">
              <p><strong>{t.pfFirst}</strong><span>{profile.prenom || "—"}</span></p>
              <p><strong>{t.pfLast}</strong><span>{profile.nom || "—"}</span></p>
              <p><strong>{t.pfEmail}</strong><span>{profile.email || "—"}</span></p>
              <p><strong>{t.pfPhone}</strong><span>{profile.telephone || "—"}</span></p>
              <p><strong>{t.pfAddress}</strong><span>{profile.adresse || "—"}</span></p>
              <p><strong>{t.pfCity}</strong><span>{profile.ville || "—"}</span></p>
            </div>

            {!isEditing && (
              <button type="button" onClick={handleEdit}>
                {t.pfEdit}
              </button>
            )}
          </div>

          {/* CARTE FORMULAIRE */}
          {isEditing && (
            <div className="profile-form">
              <h2>{t.pfEditTitle}</h2>
              <form onSubmit={handleSubmit}>
                <div style={{ gridColumn: "1 / -1", display: "flex", alignItems: "center", gap: "16px", marginBottom: "8px" }}>
                  <div
                    style={{
                      width: "64px",
                      height: "64px",
                      borderRadius: "50%",
                      background: "#981b2b",
                      color: "#fff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      overflow: "hidden",
                      flexShrink: 0,
                    }}
                  >
                    {formData.avatarUrl ? (
                      <img src={formData.avatarUrl} alt={t.pfPreview} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    ) : (
                      <DefaultAvatarIcon size={28} />
                    )}
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: "block", marginBottom: "6px" }}>{t.pfPhoto}</label>
                    <input type="file" accept="image/*" onChange={handlePhotoChange} />
                  </div>
                </div>

                <div>
                  <label>{t.pfFirst}</label>
                  <input type="text" name="prenom" value={formData.prenom} onChange={handleChange} required />
                </div>

                <div>
                  <label>{t.pfLast}</label>
                  <input type="text" name="nom" value={formData.nom} onChange={handleChange} required />
                </div>

                <div>
                  <label>{t.pfEmail}</label>
                  <input type="email" name="email" value={formData.email} onChange={handleChange} required />
                </div>

                <div>
                  <label>{t.pfPhone}</label>
                  <input type="tel" name="telephone" value={formData.telephone} onChange={handleChange} />
                </div>

                <input
                  type="text"
                  name="adresse"
                  placeholder={t.pfAddress}
                  value={formData.adresse}
                  onChange={handleChange}
                />

                <div>
                  <label>{t.pfCity}</label>
                  <input type="text" name="ville" value={formData.ville} onChange={handleChange} />
                </div>

                <button type="submit" disabled={saving}>
                  {saving ? t.pfSaving : t.pfSave}
                </button>
                <button type="button" onClick={handleCancel}>
                  {t.pfCancel}
                </button>
              </form>
            </div>
          )}
        </div>
      )}
    </main>
  );
}