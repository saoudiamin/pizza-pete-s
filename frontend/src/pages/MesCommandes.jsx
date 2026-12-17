import { useState } from "react";
import { fmt } from "../i18nAdmin";
import { nm, st } from "../i18nPages";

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
  t,
  orders,
  isConnected,
  userRole,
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
      setInfoMsg(t.mcFavHint);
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
          <span className="eyebrow">{t.mcEyebrow}</span>
          <h1 className="page-title">{t.mcTitle}</h1>
          <p className="page-subtitle">
            {t.mcSubtitle}
          </p>
        </div>

        <button
          type="button"
          className="btn-burgundy btn-pill"
          onClick={handleReorderFave}
        >
          <RefreshIcon />
          <span>{t.mcReorderFave}</span>
        </button>
      </div>

      <div className="orders-toolbar">
        <div className="tab-pills">
          <button
            type="button"
            className={`pill-tab ${tab === "all" ? "active" : ""}`}
            onClick={() => setTab("all")}
          >
            {fmt(t.mcAll, { n: orders.length })}
          </button>
          <button
            type="button"
            className={`pill-tab ${tab === "favorites" ? "active" : ""}`}
            onClick={() => setTab("favorites")}
          >
            {fmt(t.mcFav, { n: favoriteOrders.length })}
          </button>
        </div>

        <input
          type="text"
          className="search-input"
          placeholder={t.search}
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
                {tab === "favorites" ? t.mcNoFav : t.mcNone}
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
                          ? new Date(ord.updatedAt).toLocaleString(t.locale, {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : t.mcRecent}
                      </div>
                    </div>

                    <div className="order-top-right">
                      <span className="status-pill">
                        <ClockIcon />
                        <span>{st(t, ord.status)}</span>
                      </span>
                      <button
                        type="button"
                        className="btn-heart"
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFavorite(ord.orderCode);
                        }}
                        title={
                          ord.favorite ? t.mcUnfav : t.mcFavAdd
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
                              {item.quantity}x {nm(t, item.productName)}
                            </strong>
                            {!item.available && !alreadyTagged && (
                              <span className="item-meta"> {t.mcUnavail}</span>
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
                        {t.mcStatusNow} <strong>{st(t, ord.status)}</strong>
                      </span>
                      <span className="muted-text">{fmt(t.mcRef, { code: ord.orderCode })}</span>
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
                        {t.mcReorder}
                      </button>
                      <button
                        type="button"
                        className="btn-outline"
                        onClick={(e) => {
                          e.stopPropagation();
                          setTrackingCode(isTracking ? null : ord.orderCode);
                        }}
                      >
                        {isTracking ? t.mcClose : t.mcTrack}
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
            <h2 className="card-heading">{t.mcProfile}</h2>
            {isConnected ? (
              <>
                <p className="muted-text">
                  {t.mcConnectedAs}{" "}
                    <strong>
                      {userRole === "ADMIN" ? t.mcAdmin : t.mcClient}
                    </strong>.     
                </p>
                <button
                  type="button"
                  className="btn-outline btn-full"
                  onClick={onConnectClick}
                >
                  {t.mcLogout}
                </button>
              </>
            ) : (
              <>
                <p className="muted-text">
                  {t.mcLoginHint}
                </p>
                <button
                  type="button"
                  className="btn-burgundy btn-pill btn-full"
                  onClick={onConnectClick}
                >
                  <UserIcon />
                  <span>{t.mcLogin}</span>
                </button>
              </>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
}