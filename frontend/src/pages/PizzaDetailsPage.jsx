import { useEffect, useMemo, useState } from "react";
import { nm, errText } from "../i18nPages";

const PIZZAS_URL = "http://localhost:8080/api/pizzas";
const FALLBACK_PIZZA_IMG = "/images/pizza/margherita.png";

export default function PizzaDetailsPage({
  t,
  pizzaId,
  currency = "DT",
  onBackToMenu,
  onCustomizePizza,
}) {
  const [pizza, setPizza] = useState(null);
  const [selectedSizeId, setSelectedSizeId] = useState(null);
  const [selectedDoughId, setSelectedDoughId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!pizzaId) return;
    let active = true;
    setLoading(true);
    setError("");

    fetch(`${PIZZAS_URL}/${pizzaId}`)
      .then((res) => {
        if (!res.ok) throw new Error(`mnServer:${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (!active) return;
        setPizza(data);
        const cleanSizes = (data.sizes || []).filter(
          (s) => s.name?.trim().toLowerCase() !== "large"
        );
        const sizesToUse = cleanSizes.length > 0 ? cleanSizes : data.sizes || [];
        const defaultSize =
          sizesToUse.find((s) => s.name?.toLowerCase().includes("moyenne")) ||
          sizesToUse[0];
        setSelectedSizeId(defaultSize?.id ?? null);
        setSelectedDoughId(data.doughs?.[0]?.id ?? null);
      })
      .catch((e) => {
        if (active) setError(e.message || "dtNotFound");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [pizzaId]);

  const displayedSizes = useMemo(() => {
    const list = pizza?.sizes || [];
    const filtered = list.filter((s) => s.name?.trim().toLowerCase() !== "large");
    return filtered.length > 0 ? filtered : list;
  }, [pizza]);

  const computedPrice = useMemo(() => {
    if (!pizza) return 0;
    const base = Number(pizza.basePrice || 0);
    const sizeObj = displayedSizes.find((s) => s.id === selectedSizeId);
    const doughObj = (pizza.doughs || []).find((d) => d.id === selectedDoughId);
    const coef = Number(sizeObj?.coefficient ?? 1);
    const supp = Number(doughObj?.supplement ?? 0);
    return Number((base * coef + supp).toFixed(2));
  }, [pizza, displayedSizes, selectedSizeId, selectedDoughId]);

  const getPizzaImage = (p) => {
    if (p?.imageUrl) return p.imageUrl;
    const slug = (p?.name || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    return `/images/pizza/${slug}.png`;
  };

  return (
    <section className="comp-wrapper">
      <button
        type="button"
        className="btn-ghost"
        onClick={onBackToMenu}
        style={{ marginBottom: "18px" }}
      >
        {t.dtBack}
      </button>

      {loading && <p className="muted-text">{t.dtLoading}</p>}
      {error && <p className="feedback-error">{errText(t, error)}</p>}

      {pizza && (
        <div className="pp-card details-card">
          <div className="details-grid">
            {/* COLONNE GAUCHE : IMAGE */}
            <div className="details-hero">
              <img
                src={getPizzaImage(pizza)}
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_PIZZA_IMG;
                }}
                alt={nm(t, pizza.name)}
              />
            </div>

            {/* COLONNE DROITE : INFOS */}
            <div className="details-info">
              <span className="eyebrow">{t.dtEyebrow}</span>
              <div className="details-title-row">
                <h1 className="page-title" style={{ marginBottom: 0 }}>
                  {nm(t, pizza.name)}
                </h1>
                <span className="order-total" style={{ fontSize: "2rem" }}>
                  {computedPrice.toFixed(2)} {currency}
                </span>
              </div>

              <p className="page-subtitle" style={{ marginTop: "8px", marginBottom: "22px" }}>
                {nm(t, pizza.description) || t.mnDefaultDesc}
              </p>

              {(pizza.defaultToppings || []).length > 0 && (
                <div className="details-block">
                  <h3 className="comp-section-title">{t.dtBase}</h3>
                  <div className="tab-pills" style={{ marginTop: "8px" }}>
                    {pizza.defaultToppings.map((tp) => (
                      <span key={tp.id} className="pill-tab active">
                        {nm(t, tp.name)}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="details-block">
                <h3 className="comp-section-title">{t.dtSizes}</h3>
                <div className="tab-pills" style={{ marginTop: "8px" }}>
                  {displayedSizes.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      className={`pill-tab ${selectedSizeId === s.id ? "active" : ""}`}
                      onClick={() => setSelectedSizeId(s.id)}
                    >
                      {nm(t, s.name)} {s.diameterCm ? `(Ø ${s.diameterCm} ${t.cm})` : ""} · ×
                      {s.coefficient}
                    </button>
                  ))}
                </div>
              </div>

              <div className="details-block">
                <h3 className="comp-section-title">{t.dtDoughs}</h3>
                <div className="tab-pills" style={{ marginTop: "8px" }}>
                  {(pizza.doughs || []).map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      className={`pill-tab ${selectedDoughId === d.id ? "active" : ""}`}
                      onClick={() => setSelectedDoughId(d.id)}
                    >
                      {nm(t, d.name)} (+{Number(d.supplement || 0).toFixed(2)} {currency})
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ marginTop: "26px" }}>
                <button
                  type="button"
                  className="btn-burgundy btn-pill"
                  onClick={() => onCustomizePizza(pizza.id)}
                >
                  {t.dtCustomize}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}