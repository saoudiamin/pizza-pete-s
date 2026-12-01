import { useEffect, useState } from "react";
import CartService from "../cartService";

const PIZZAS_URL = "http://localhost:8080/api/pizzas";
const FALLBACK_PIZZA_IMG = "/images/pizza/margherita.png";

export default function MenuPage({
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
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(PIZZAS_URL)
      .then((res) => {
        if (!res.ok) throw new Error(`Erreur serveur (${res.status})`);
        return res.json();
      })
      .then(setPizzas)
      .catch((e) => setError(e.message || "Impossible de charger le menu."))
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
      if (!res.ok) throw new Error("Impossible de récupérer les options.");
      const details = await res.json();

      const defaultSize =
        details.sizes?.find((s) => s.name?.toLowerCase().includes("moyenne")) ||
        details.sizes?.[0];
      const defaultDough = details.doughs?.[0];

      if (!defaultSize || !defaultDough) {
        throw new Error("Taille ou pâte par défaut manquante.");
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
      setFeedback({
        type: "ok",
        text: `✔ ${pizza.name} ajoutée au panier !`,
      });
    } catch (e) {
      setFeedback({
        type: "error",
        text: e.message || "Erreur lors de l'ajout au panier.",
      });
    } finally {
      setAddingId(null);
    }
  };

  if (loading) {
    return (
      <section className="comp-wrapper">
        <p className="muted-text">Chargement du menu...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="comp-wrapper">
        <p className="feedback-error">{error}</p>
      </section>
    );
  }

  return (
    <section className="comp-wrapper">
      <span className="eyebrow">NOTRE CARTE</span>
      <h1 className="page-title">NOTRE MENU</h1>
      <p className="page-subtitle">
        Cliquez sur une pizza pour l&apos;ajouter directement au panier, ou
        choisissez Détails / Personnaliser.
      </p>

      {feedback && (
        <p
          className={
            feedback.type === "ok" ? "feedback-success" : "feedback-error"
          }
        >
          {feedback.text}
        </p>
      )}

      <div className="menu-cards-grid">
        {pizzas.map((p) => (
          <article key={p.id} className="menu-pizza-card">
            <div
              className="menu-pizza-hero menu-pizza-clickable"
              onClick={() => handleQuickAdd(p)}
              title="Cliquer pour ajouter au panier"
            >
              <img
                src={getPizzaImage(p)}
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_PIZZA_IMG;
                }}
                alt={p.name}
              />
              <span className="quick-add-badge">
                {addingId === p.id ? "Ajout..." : "+ Ajouter au panier"}
              </span>
            </div>

            <div className="menu-pizza-body">
              <div>
                <div className="order-card-top">
                  <h3 className="summary-title" style={{ fontSize: "1.15rem" }}>
                    {p.name}
                  </h3>
                  <span className="order-total">
                    {Number(p.basePrice || 0).toFixed(2)} {currency}
                  </span>
                </div>
                <p className="summary-desc">
                  {p.description || "Pizza artisanale Pizza Pete's."}
                </p>
              </div>

              <div className="menu-card-actions">
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => onSelectPizzaDetails(p.id)}
                >
                  DÉTAILS
                </button>
                <button
                  type="button"
                  className="btn-burgundy btn-pill"
                  style={{ padding: "9px 16px" }}
                  onClick={() => onCustomizePizza(p.id)}
                >
                  PERSONNALISER
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}