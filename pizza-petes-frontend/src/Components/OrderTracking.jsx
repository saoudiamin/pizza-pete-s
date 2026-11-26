import React, { useState } from "react";

const ETAPES = [
  { id: 1, label: "EN PRÉPARATION" },
  { id: 2, label: "PRÊTE AU RETRAIT" },
  { id: 3, label: "TERMINÉE" },
];

export default function OrderTracking({ order, onBackToCart, onReorder }) {
  const [step, setStep] = useState(1);
  const [isFavorite, setIsFavorite] = useState(false);

  if (!order) return null;

  const currentLabel = ETAPES.find((e) => e.id === step)?.label || "EN PRÉPARATION";

  const handleNextStep = () => {
    setStep((prev) => (prev < 3 ? prev + 1 : 1));
  };

  return (
    <div className="page-container">
      <button className="link-back" onClick={onBackToCart}>
        ← MES COMMANDES
      </button>

      <div className="tracking-header">
        <div>
          <span className="eyebrow">COMMANDE #{order.idCommande || "PP-1042"}</span>
          <h1 className="page-title">SUIVI DE COMMANDE</h1>
          <p className="subtitle">
            {order.dateFormatted} · <strong>Retrait sur place</strong>
          </p>
        </div>
        <span className="status-badge">🕒 {currentLabel}</span>
      </div>

      {/* Stepper 3 étapes (Sans livraison) */}
      <div className="card stepper-card">
        <div className="stepper-grid">
          {ETAPES.map((etape) => {
            const active = step >= etape.id;
            return (
              <div key={etape.id} className="stepper-item">
                <div className={`step-circle ${active ? "active" : ""}`}>
                  {etape.id}
                </div>
                <span className={`step-label ${active ? "active" : ""}`}>
                  {etape.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Boutons d'action */}
      <div className="tracking-actions">
        <button className="btn-primary" onClick={handleNextStep}>
          ÉTAPE SUIVANTE (DÉMONSTRATION)
        </button>
        <button
          className={`btn-outline ${isFavorite ? "fav-active" : ""}`}
          onClick={() => setIsFavorite(!isFavorite)}
        >
          {isFavorite ? "♥ FAVORITE" : "♡ MARQUER COMME FAVORITE"}
        </button>
        <button className="btn-ghost" onClick={onReorder}>
          ↻ RECOMMANDER CETTE COMMANDE
        </button>
      </div>

      <p className="helper-note">
        Dans l'application finale, l'état de la commande est mis à jour par le personnel de la pizzeria.
      </p>

      {/* Grille inférieure : Contenu + Récupération (Retrait uniquement) */}
      <div className="two-col-grid">
        <div className="card">
          <h3 className="card-title">CONTENU DE LA COMMANDE</h3>
          {order.lignes?.map((ligne, idx) => (
            <div key={idx} className="summary-line">
              <div>
                <strong>{ligne.quantite} × {ligne.pizza?.nom}</strong>
                <div className="item-meta">
                  {ligne.taille?.nom} · {ligne.pate?.nom}
                  {ligne.garnitures?.length > 0 &&
                    ` · ${ligne.garnitures.map((g) => g.garniture?.nom).join(", ")}`}
                </div>
              </div>
              <strong>{(ligne.prixUnitaire * ligne.quantite).toFixed(2)} €</strong>
            </div>
          ))}
          <hr className="divider" />
          <div className="total-row">
            <span>PRIX TOTAL</span>
            <span className="total-price">{Number(order.total).toFixed(2)} €</span>
          </div>
        </div>

        <div className="card">
          <h3 className="card-title">RÉCUPÉRATION</h3>
          <div className="pickup-info">
            <p className="pickup-mode">🏪 <strong>Retrait sur place</strong></p>
            <p>Client : <strong>{order.clientName || "CLIENT PIZZA PETE"}</strong></p>
            <p>Téléphone : <strong>{order.phone || "+216 51 574 614"}</strong></p>
            {order.note && <p className="item-meta">Remarque : {order.note}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}