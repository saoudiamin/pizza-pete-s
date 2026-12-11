import { useEffect, useState } from "react";
import CartService from "../cartService";
import { nm, errText, feedbackText } from "../i18nPages";

const PIZZAS_URL = "http://localhost:8080/api/pizzas";
const FALLBACK_PIZZA_IMG = "/images/pizza/margherita.png";


export default function MenuPage({
  t,
  userId = 1,
  currency = "DT",
  onSelectPizzaDetails,
  onCustomizePizza,
  onCartUpdated,
}) {
  const [pizzas, setPizzas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addingId, setAddingId] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(PIZZAS_URL)
      .then((res) => {
        if (!res.ok) throw new Error(`mnServer:${res.status}`);
        return res.json();
      })
      .then(setPizzas)
      .catch((e) => setError(e.message || "mnLoadFail"))
      .finally(() => setLoading(false));
  }, []);

  const getPizzaImage = (pizza) => {
    if (pizza?.imageUrl) return pizza.imageUrl;
    const slug = (pizza?.name || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    return `/images/pizza/${slug}.png`;
  };

  const handleQuickAdd = async (pizza) => {
    if (addingId) return;
    setAddingId(pizza.id);
    setFeedback(null);
    try {
      const res = await fetch(`${PIZZAS_URL}/${pizza.id}`);
      if (!res.ok) throw new Error("mnOptionsFail");
      const details = await res.json();

      const defaultSize =
        details.sizes?.find((s) => s.name?.toLowerCase().includes("moyenne")) ||
        details.sizes?.[0];
      const defaultDough = details.doughs?.[0];

      if (!defaultSize || !defaultDough) {
        throw new Error("mnNoDefault");
      }

      await CartService.addToCart({
        userId,
        pizzaId: pizza.id,
        sizeId: defaultSize.id,
        doughId: defaultDough.id,
        toppings: [],
        quantity: 1,
      });

      if (onCartUpdated) await onCartUpdated();
      setFeedback({ type: "ok", key: "mnAdded", vars: { name: nm(t, pizza.name) } });
    } catch (e) {
      setFeedback({ type: "error", raw: e.message || "mnAddFail" });
    } finally {
      setAddingId(null);
    }
  };

  if (loading) {
    return (
      <section className="comp-wrapper">
        <p className="muted-text">{t.mnLoading}</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="comp-wrapper">
        <p className="feedback-error">{errText(t, error)}</p>
      </section>
    );
  }

  return (
    <section className="comp-wrapper">
      <span className="eyebrow">{t.mnEyebrow}</span>
      <h1 className="page-title">{t.mnTitle}</h1>
      <p className="page-subtitle">
        {t.mnSubtitle}
      </p>

      {feedback && (
        <p
          className={
            feedback.type === "ok" ? "feedback-success" : "feedback-error"
          }
        >
          {feedbackText(t, feedback)}
        </p>
      )}

      <div className="menu-cards-grid">
        {pizzas.map((p) => (
          <article key={p.id} className="menu-pizza-card">
            <div
              className="menu-pizza-hero menu-pizza-clickable"
              onClick={() => handleQuickAdd(p)}
              title={t.mnClickAdd}
            >
              <img
                src={getPizzaImage(p)}
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_PIZZA_IMG;
                }}
                alt={nm(t, p.name)}
              />
              <span className="quick-add-badge">
                {addingId === p.id ? t.mnAdding : t.mnAddBadge}
              </span>
            </div>

            <div className="menu-pizza-body">
              <div>
                <div className="order-card-top">
                  <h3 className="summary-title" style={{ fontSize: "1.15rem" }}>
                    {nm(t, p.name)}
                  </h3>
                  <span className="order-total">
                    {Number(p.basePrice || 0).toFixed(2)} {currency}
                  </span>
                </div>
                <p className="summary-desc">
                  {nm(t, p.description) || t.mnDefaultDesc}
                </p>
              </div>

              <div className="menu-card-actions">
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => onSelectPizzaDetails(p.id)}
                >
                  {t.mnDetails}
                </button>
                <button
                  type="button"
                  className="btn-burgundy btn-pill"
                  style={{ padding: "9px 16px" }}
                  onClick={() => onCustomizePizza(p.id)}
                >
                  {t.mnCustomize}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}