import { useEffect, useMemo, useState } from "react";
import CartService from "../cartService";

const API_BASE = "http://localhost:8080/api";
const FALLBACK_PIZZA_IMG = "/images/pizza/margherita.png";

export default function ComposerPage({
  userId = 1,
  currency = "DT",
  initialPizzaId = null,
  onCartUpdated,
  onGoToCart,
}) {
  const [pizzas, setPizzas] = useState([]);
  const [allToppings, setAllToppings] = useState([]);
  const [details, setDetails] = useState(null);

  const [selectedPizzaId, setSelectedPizzaId] = useState(initialPizzaId);
  const [selectedSizeId, setSelectedSizeId] = useState(null);
  const [selectedDoughId, setSelectedDoughId] = useState(null);
  const [removedToppingIds, setRemovedToppingIds] = useState([]);
  const [addedToppingIds, setAddedToppingIds] = useState([]);
  const [quantity, setQuantity] = useState(1);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    Promise.all([
      fetch(`${API_BASE}/pizzas`).then((r) => r.json()),
      fetch(`${API_BASE}/toppings`).then((r) => r.json()),
    ])
      .then(([pz, tp]) => {
        setPizzas(pz || []);
        setAllToppings(tp || []);
        const startId =
          initialPizzaId && pz.some((p) => p.id === initialPizzaId)
            ? initialPizzaId
            : pz[0]?.id || null;
        setSelectedPizzaId(startId);
      })
      .catch(() =>
        setFeedback({ type: "error", text: "Erreur de chargement des données." })
      )
      .finally(() => setLoading(false));
  }, [initialPizzaId]);

  useEffect(() => {
    if (!selectedPizzaId) return;
    fetch(`${API_BASE}/pizzas/${selectedPizzaId}`)
      .then((r) => r.json())
      .then((d) => {
        setDetails(d);
        const defaultSize =
          d.sizes?.find((s) => s.name?.toLowerCase().includes("moyenne")) ||
          d.sizes?.[0];
        setSelectedSizeId(defaultSize?.id || null);
        setSelectedDoughId(d.doughs?.[0]?.id || null);
        setRemovedToppingIds([]);
        setAddedToppingIds([]);
      });
  }, [selectedPizzaId]);

  const uniqueToppings = useMemo(() => {
    const seen = new Set();
    return (allToppings || []).filter((t) => {
      const key = (t.name || "").trim().toLowerCase();
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [allToppings]);

  const baseRecipeIds = useMemo(
    () => new Set((details?.defaultToppings || []).map((t) => t.id)),
    [details]
  );

  const toggleTopping = (toppingId) => {
    setFeedback(null);
    if (baseRecipeIds.has(toppingId)) {
      setRemovedToppingIds((prev) =>
        prev.includes(toppingId)
          ? prev.filter((id) => id !== toppingId)
          : [...prev, toppingId]
      );
    } else {
      setAddedToppingIds((prev) =>
        prev.includes(toppingId)
          ? prev.filter((id) => id !== toppingId)
          : [...prev, toppingId]
      );
    }
  };

  const handleSurpriseMe = () => {
    if (!pizzas.length) return;
    const randomPizza = pizzas[Math.floor(Math.random() * pizzas.length)];
    setSelectedPizzaId(randomPizza.id);
    setFeedback({ type: "ok", text: `✨ Surprise : ${randomPizza.name} !` });
  };

  const selectedSize = details?.sizes?.find((s) => s.id === selectedSizeId);
  const selectedDough = details?.doughs?.find((d) => d.id === selectedDoughId);

  const unitPrice = useMemo(() => {
    if (!details) return 0;
    const base = Number(details.basePrice || 0);
    const coef = Number(selectedSize?.coefficient ?? 1);
    const supp = Number(selectedDough?.supplement ?? 0);

    const extraToppingsPrice = addedToppingIds.reduce((sum, id) => {
      const t = uniqueToppings.find((item) => item.id === id);
      return sum + Number(t?.price || 0);
    }, 0);

    return Number((base * coef + supp + extraToppingsPrice).toFixed(2));
  }, [details, selectedSize, selectedDough, addedToppingIds, uniqueToppings]);

  const totalPrice = Number((unitPrice * quantity).toFixed(2));

  const compositionSummary = useMemo(() => {
    const parts = [];
    if (selectedSize) parts.push(selectedSize.name);
    if (selectedDough) parts.push(selectedDough.name);
    addedToppingIds.forEach((id) => {
      const t = uniqueToppings.find((x) => x.id === id);
      if (t) parts.push(`+ ${t.name}`);
    });
    removedToppingIds.forEach((id) => {
      const t = uniqueToppings.find((x) => x.id === id);
      if (t) parts.push(`Sans ${t.name}`);
    });
    return parts.join(" · ");
  }, [selectedSize, selectedDough, addedToppingIds, removedToppingIds, uniqueToppings]);

  const getPizzaImage = (pizza) => {
    if (pizza?.imageUrl) return pizza.imageUrl;
    if (!pizza?.name) return FALLBACK_PIZZA_IMG;
    const slug = pizza.name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    return `/images/pizza/${slug}.png`;
  };

  const getToppingImage = (toppingName) => {
    const slug = toppingName
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    return `/images/topping/${slug}.png`;
  };

  const handleAddToCart = async () => {
    if (!selectedPizzaId || !selectedSizeId || !selectedDoughId) return;
    setSubmitting(true);
    setFeedback(null);

    const toppingActions = [
      ...addedToppingIds.map((toppingId) => ({ toppingId, action: "ADD" })),
      ...removedToppingIds.map((toppingId) => ({ toppingId, action: "REMOVE" })),
    ];

    try {
      await CartService.addToCart({
        userId,
        pizzaId: selectedPizzaId,
        sizeId: selectedSizeId,
        doughId: selectedDoughId,
        toppings: toppingActions,
        quantity,
      });

      if (onCartUpdated) await onCartUpdated();
      setFeedback({
        type: "ok",
        text: `✔ Ajouté au panier : ${quantity} × ${details.name} (${totalPrice.toFixed(2)} ${currency})`,
      });
    } catch (e) {
      setFeedback({
        type: "error",
        text: e.message || "Erreur lors de l'ajout au panier.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <section className="comp-wrapper">
        <p className="muted-text">Chargement du compositeur...</p>
      </section>
    );
  }

  return (
    <section className="comp-wrapper">
      <div className="comp-head">
        <div>
          <span className="eyebrow">NEW ORDER</span>
          <h1 className="page-title">COMPOSEZ VOTRE PIZZA</h1>
          <p className="page-subtitle">
            Une base, une taille, un type de pâte, des garnitures : le prix se met
            à jour au fur et à mesure.
          </p>
        </div>
        <div className="comp-head-actions">
          <button
            type="button"
            className="btn-outline"
            onClick={handleSurpriseMe}
          >
            ✨ SURPRISE ME
          </button>
          <button type="button" className="btn-outline" onClick={onGoToCart}>
            🛍️ MON PANIER
          </button>
        </div>
      </div>

      {feedback && (
        <p
          className={
            feedback.type === "ok" ? "feedback-success" : "feedback-error"
          }
        >
          {feedback.text}
        </p>
      )}

      <div className="comp-grid">
        <div>
          {/* 1. BASE */}
          <div className="comp-section-card">
            <div className="comp-section-head">
              <h2 className="comp-section-title">BASE</h2>
            </div>
            <div className="base-grid">
              {pizzas.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={`base-card ${selectedPizzaId === p.id ? "selected" : ""}`}
                  onClick={() => setSelectedPizzaId(p.id)}
                >
                  <img
                    src={getPizzaImage(p)}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_PIZZA_IMG;
                    }}
                    alt={p.name}
                    className="base-thumb"
                  />
                  <span className="base-name">{p.name}</span>
                </button>
              ))}
            </div>
          </div>

          {details && (
            <>
              {/* 2. TAILLE */}
              <div className="comp-section-card">
                <div className="comp-section-head">
                  <h2 className="comp-section-title">TAILLE</h2>
                  <span className="comp-section-hint">
                    Une seule taille par pizza
                  </span>
                </div>
                <div className="choice-grid">
                  {(details.sizes || []).map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      className={`choice-card ${selectedSizeId === s.id ? "selected" : ""}`}
                      onClick={() => setSelectedSizeId(s.id)}
                    >
                      <div className="choice-title">{s.name}</div>
                      <div className="choice-sub">
                        {s.diameterCm ? `Ø ${s.diameterCm} CM` : `×${s.coefficient}`}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* 3. TYPE DE PÂTE */}
              <div className="comp-section-card">
                <div className="comp-section-head">
                  <h2 className="comp-section-title">TYPE DE PÂTE</h2>
                  <span className="comp-section-hint">
                    Selon la disponibilité
                  </span>
                </div>
                <div className="choice-grid">
                  {(details.doughs || []).map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      className={`choice-card ${selectedDoughId === d.id ? "selected" : ""}`}
                      onClick={() => setSelectedDoughId(d.id)}
                    >
                      <div className="choice-title">{d.name}</div>
                      <div className="choice-sub">
                        {d.description || "ARTISANALE"}
                      </div>
                      {Number(d.supplement) > 0 && (
                        <div className="choice-price">
                          +{Number(d.supplement).toFixed(2)} {currency}
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* 4. GARNITURES */}
              <div className="comp-section-card">
                <div className="comp-section-head">
                  <h2 className="comp-section-title">GARNITURES</h2>
                  <span className="comp-section-hint">
                    Cliquez pour ajouter ou retirer
                  </span>
                </div>
                <div className="toppings-grid">
                  {uniqueToppings.map((t) => {
                    const isBase = baseRecipeIds.has(t.id);
                    const isRemoved = removedToppingIds.includes(t.id);
                    const isAdded = addedToppingIds.includes(t.id);
                    const isActive = (isBase && !isRemoved) || isAdded;

                    return (
                      <button
                        key={t.id}
                        type="button"
                        className={`topping-card ${isActive ? "active" : ""} ${
                          isRemoved ? "removed" : ""
                        }`}
                        onClick={() => toggleTopping(t.id)}
                      >
                        <img
                          src={getToppingImage(t.name)}
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                          alt={t.name}
                          className="topping-img"
                        />
                        <span className="base-name">{t.name}</span>
                        <span className="topping-badge">
                          {isBase
                            ? isRemoved
                              ? "Retiré"
                              : "Inclus"
                            : `+${Number(t.price).toFixed(2)} ${currency}`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>

        {/* RÉSUMÉ STICKY */}
        {details && (
          <aside className="summary-box">
            <div className="summary-hero">
              <img
                src={getPizzaImage(details)}
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_PIZZA_IMG;
                }}
                alt={details.name}
              />
            </div>

            <div className="summary-body">
              <h2 className="summary-title">{details.name}</h2>
              <p className="summary-desc">{compositionSummary}</p>

              <div className="summary-row">
                <div className="qty-pill">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  >
                    −
                  </button>
                  <strong>{quantity}</strong>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                  >
                    +
                  </button>
                </div>

                <div className="summary-total-block">
                  <span className="summary-total-label">TOTAL</span>
                  <span className="summary-total-value">
                    {totalPrice.toFixed(2)} {currency}
                  </span>
                </div>
              </div>

              <button
                type="button"
                className="summary-cta"
                disabled={submitting}
                onClick={handleAddToCart}
              >
                🛍️ {submitting ? "AJOUT..." : "AJOUTER AU PANIER"}
              </button>

              <p className="summary-note">
                Le prix total du panier se recalcule automatiquement à chaque ajout.
              </p>
            </div>
          </aside>
        )}
      </div>
    </section>
  );
}