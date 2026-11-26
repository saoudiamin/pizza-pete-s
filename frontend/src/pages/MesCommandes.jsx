import { useState } from "react";

function HeartIcon({ filled }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill={filled ? "#8B1B2B" : "none"} stroke={filled ? "#8B1B2B" : "#6E655F"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

function RefreshIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 4 23 10 17 10" />
      <polyline points="1 20 1 14 7 14" />
      <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

export default function MesCommandes({
  orders,
  isConnected,
  onToggleFavorite,
  onReorder,
  onConnectClick,
  currency = "DT",
}) {
  const [tab, setTab] = useState("all");
  const [selectedCode, setSelectedCode] = useState(null);
  const [trackingCode, setTrackingCode] = useState(null);
  const [search, setSearch] = useState("");
  const [infoMsg, setInfoMsg] = useState("");

  const favoriteOrders = orders.filter((o) => o.favorite);
  const baseList = tab === "favorites" ? favoriteOrders : orders;

  const displayedOrders = baseList.filter((o) =>
    o.orderCode.toUpperCase().includes(search.trim().toUpperCase())
  );

  const handleReorderFave = () => {
    setInfoMsg("");
    if (favoriteOrders.length === 0) {
      setInfoMsg("Cliquez sur le cœur d'une commande pour l'ajouter aux favoris.");
      return;
    }
    const target =
      favoriteOrders.find((o) => o.orderCode === selectedCode) ||
      favoriteOrders[0];
    onReorder(target.orderCode);
  };

  // Calcul uniquement sur les articles disponibles
  const getOrderTotal = (ord) =>
    (ord.items || [])
      .filter((i) => i.available)
      .reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);

  return (
    <section className="page-container">
      <div className="page-header-row">
        <div>
          <span className="eyebrow">ESPACE CLIENT</span>
          <h1 className="page-title">MES COMMANDES</h1>
          <p className="page-subtitle">
            Historique, commandes favorites et accès à votre profil. Une
            commande favorite peut être recommandée en un clic.
          </p>
        </div>

        <button
          type="button"
          className="btn-burgundy btn-pill"
          onClick={handleReorderFave}
        >
          <RefreshIcon />
          <span>RE-ORDER MY FAVE</span>
        </button>
      </div>

      <div className="orders-toolbar">
        <div className="tab-pills">
          <button
            type="button"
            className={`pill-tab ${tab === "all" ? "active" : ""}`}
            onClick={() => setTab("all")}
          >
            Toutes ({orders.length})
          </button>
          <button
            type="button"
            className={`pill-tab ${tab === "favorites" ? "active" : ""}`}
            onClick={() => setTab("favorites")}
          >
            Mes favoris ({favoriteOrders.length})
          </button>
        </div>

        <input
          type="text"
          className="search-input"
          placeholder="Rechercher par code (ex: CMD-001)"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {infoMsg && <p className="feedback-error">{infoMsg}</p>}

      <div className="orders-grid">
        <div className="orders-list">
          {displayedOrders.length === 0 ? (
            <div className="pp-card empty-card">
              <p className="muted-text">
                {tab === "favorites"
                  ? "Aucune commande favorite pour le moment."
                  : "Aucune commande trouvée."}
              </p>
            </div>
          ) : (
            displayedOrders.map((ord) => {
              const total = getOrderTotal(ord);
              const isSelected = selectedCode === ord.orderCode;
              const isTracking = trackingCode === ord.orderCode;

              return (
                <article
                  key={ord.id}
                  className={`pp-card order-card ${isSelected ? "selected" : ""}`}
                  onClick={() => setSelectedCode(ord.orderCode)}
                >
                  <div className="order-card-top">
                    <div>
                      <div className="order-code">{ord.orderCode}</div>
                      <div className="order-date">
                        {ord.updatedAt
                          ? new Date(ord.updatedAt).toLocaleString("fr-FR", {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "Commande récente"}
                      </div>
                    </div>

                    <div className="order-top-right">
                      <span className="status-pill">
                        <ClockIcon />
                        <span>{ord.status}</span>
                      </span>
                      <button
                        type="button"
                        className="btn-heart"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFavorite(ord.orderCode);
                        }}
                        title={
                          ord.favorite
                            ? "Retirer des favoris"
                            : "Ajouter aux favoris"
                        }
                      >
                        <HeartIcon filled={ord.favorite} />
                      </button>
                    </div>
                  </div>

                  <div className="order-items">
                    {(ord.items || []).map((item) => {
                      const alreadyTagged = item.productName
                        .toLowerCase()
                        .includes("indisponible");

                      return (
                        <div key={item.id} className="order-item-line">
                          <span
                            className={item.available ? "" : "item-unavailable"}
                          >
                            <strong className="item-name">
                              {item.quantity}x {item.productName}
                            </strong>
                            {!item.available && !alreadyTagged && (
                              <span className="item-meta"> (Indisponible)</span>
                            )}
                          </span>
                          <span
                            className={`item-price ${
                              item.available ? "" : "item-unavailable"
                            }`}
                          >
                            {(item.unitPrice * item.quantity).toFixed(2)}{" "}
                            {currency}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {isTracking && (
                    <div className="tracking-inline-box">
                      <span>
                        Statut actuel : <strong>{ord.status}</strong>
                      </span>
                      <span className="muted-text">Réf. {ord.orderCode}</span>
                    </div>
                  )}

                  <div className="order-card-bottom">
                    <span className="order-total">
                      {total.toFixed(2)} {currency}
                    </span>

                    <div className="order-actions">
                      <button
                        type="button"
                        className="btn-ghost"
                        onClick={(e) => {
                          e.stopPropagation();
                          onReorder(ord.orderCode);
                        }}
                      >
                        RECOMMANDER
                      </button>
                      <button
                        type="button"
                        className="btn-outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          setTrackingCode(isTracking ? null : ord.orderCode);
                        }}
                      >
                        {isTracking ? "FERMER" : "SUIVRE"}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>

        <aside className="profile-sidebar">
          <div className="pp-card profile-card">
            <h2 className="card-heading">MON PROFIL</h2>
            {isConnected ? (
              <>
                <p className="muted-text">
                  Connecté en tant que <strong>Client Pizza Pete&apos;s</strong>.
                </p>
                <button
                  type="button"
                  className="btn-outline btn-full"
                  onClick={onConnectClick}
                >
                  SE DÉCONNECTER
                </button>
              </>
            ) : (
              <>
                <p className="muted-text">
                  Connectez-vous pour retrouver vos informations personnelles et
                  les réutiliser à la commande.
                </p>
                <button
                  type="button"
                  className="btn-burgundy btn-pill btn-full"
                  onClick={onConnectClick}
                >
                  <UserIcon />
                  <span>SE CONNECTER</span>
                </button>
              </>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
}