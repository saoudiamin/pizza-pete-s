import { useEffect, useMemo, useState } from "react";
import CartService from "../cartService";
import { fmt } from "../i18nAdmin";
import { nm, feedbackText } from "../i18nPages";

const API_BASE = "http://localhost:8080/api";
const FALLBACK_PIZZA_IMG = "/images/pizza/margherita.png";

export default function ComposerPage({
  t,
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
      .catch(() => setFeedback({ type: "error", key: "cpLoadErr" }))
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
    setFeedback({ type: "ok", key: "cpSurprise", vars: { name: nm(t, randomPizza.name) } });
  };

  const selectedSize = details?.sizes?.find((s) => s.id === selectedSizeId);
  const selectedDough = details?.doughs?.find((d) => d.id === selectedDoughId);

  const unitPrice = useMemo(() => {
    if (!details) return 0;
    const base = Number(details.basePrice || 0);
    const coef = Number(selectedSize?.coefficient ?? 1);
    const supp = Number(selectedDough?.supplement ?? 0);

    const extraToppingsPrice = addedToppingIds.reduce((sum, id) => {
      const tp = uniqueToppings.find((item) => item.id === id);
      return sum + Number(tp?.price || 0);
    }, 0);

    return Number((base * coef + supp + extraToppingsPrice).toFixed(2));
  }, [details, selectedSize, selectedDough, addedToppingIds, uniqueToppings]);

  const totalPrice = Number((unitPrice * quantity).toFixed(2));

  const compositionSummary = useMemo(() => {
    const parts = [];
    if (selectedSize) parts.push(nm(t, selectedSize.name));
    if (selectedDough) parts.push(nm(t, selectedDough.name));
    addedToppingIds.forEach((id) => {
      const tp = uniqueToppings.find((x) => x.id === id);
      if (tp) parts.push(`+ ${nm(t, tp.name)}`);
    });
    removedToppingIds.forEach((id) => {
      const tp = uniqueToppings.find((x) => x.id === id);
      if (tp) parts.push(fmt(t.cpWithout, { name: nm(t, tp.name) }));
    });
    return parts.join(" · ");
  }, [t, selectedSize, selectedDough, addedToppingIds, removedToppingIds, uniqueToppings]);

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
        key: "cpAdded",
        vars: { q: quantity, name: nm(t, details.name), total: totalPrice.toFixed(2), cur: currency },
      });
    } catch (e) {
      setFeedback({ type: "error", raw: e.message || "mnAddFail" });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <section className="comp-wrapper">
        <p className="muted-text">{t.cpLoading}</p>
      </section>
    );
  }

  return (
    <section className="comp-wrapper">
      <div className="comp-head">
        <div>
          <span className="eyebrow">{t.cpEyebrow}</span>
          <h1 className="page-title">{t.cpTitle}</h1>
          <p className="page-subtitle">
            {t.cpSubtitle}
          </p>
        </div>
        <div className="comp-head-actions">
          <button
            type="button"
            className="btn-outline"
            onClick={handleSurpriseMe}
          >
            {t.cpSurpriseBtn}
          </button>
          <button type="button" className="btn-outline" onClick={onGoToCart}>
            {t.cpMyCart}
          </button>
        </div>
      </div>

      {feedback && (
        <p
          className={
            feedback.type === "ok" ? "feedback-success" : "feedback-error"
          }
        >
          {feedbackText(t, feedback)}
        </p>
      )}

      <div className="comp-grid">
        <div>
          {/* 1. BASE */}
          <div className="comp-section-card">
            <div className="comp-section-head">
              <h2 className="comp-section-title">{t.cpBase}</h2>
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
                    alt={nm(t, p.name)}
                    className="base-thumb"
                  />
                  <span className="base-name">{nm(t, p.name)}</span>
                </button>
              ))}
            </div>
          </div>

          {details && (
            <>
              {/* 2. TAILLE */}
              <div className="comp-section-card">
                <div className="comp-section-head">
                  <h2 className="comp-section-title">{t.cpSize}</h2>
                  <span className="comp-section-hint">
                    {t.cpSizeHint}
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
                      <div className="choice-title">{nm(t, s.name)}</div>
                      <div className="choice-sub">
                        {s.diameterCm ? `Ø ${s.diameterCm} ${t.cm.toUpperCase()}` : `×${s.coefficient}`}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* 3. TYPE DE PÂTE */}
              <div className="comp-section-card">
                <div className="comp-section-head">
                  <h2 className="comp-section-title">{t.cpDough}</h2>
                  <span className="comp-section-hint">
                    {t.cpDoughHint}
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
                      <div className="choice-title">{nm(t, d.name)}</div>
                      <div className="choice-sub">
                        {nm(t, d.description) || t.cpArtisan}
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
                  <h2 className="comp-section-title">{t.cpToppings}</h2>
                  <span className="comp-section-hint">
                    {t.cpToppingsHint}
                  </span>
                </div>
                <div className="toppings-grid">
                  {uniqueToppings.map((tp) => {
                    const isBase = baseRecipeIds.has(tp.id);
                    const isRemoved = removedToppingIds.includes(tp.id);
                    const isAdded = addedToppingIds.includes(tp.id);
                    const isActive = (isBase && !isRemoved) || isAdded;

                    return (
                      <button
                        key={tp.id}
                        type="button"
                        className={`topping-card ${isActive ? "active" : ""} ${
                          isRemoved ? "removed" : ""
                        }`}
                        onClick={() => toggleTopping(tp.id)}
                      >
                        <img
                          src={getToppingImage(tp.name)}
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                          alt={nm(t, tp.name)}
                          className="topping-img"
                        />
                        <span className="base-name">{nm(t, tp.name)}</span>
                        <span className="topping-badge">
                          {isBase
                            ? isRemoved
                              ? t.cpRemoved
                              : t.cpIncluded
                            : `+${Number(tp.price).toFixed(2)} ${currency}`}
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
                alt={nm(t, details.name)}
              />
            </div>

            <div className="summary-body">
              <h2 className="summary-title">{nm(t, details.name)}</h2>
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
                  <span className="summary-total-label">{t.cpTotal}</span>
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
                🛍️ {submitting ? t.cpAdding : t.cpAddCart}
              </button>

              <p className="summary-note">
                {t.cpNote}
              </p>
            </div>
          </aside>
        )}
      </div>
    </section>
  );
}