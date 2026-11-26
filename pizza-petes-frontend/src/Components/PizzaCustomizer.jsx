import React, { useState, useEffect } from 'react';
import CartService from '../Services/CartService';

const PIZZAS = [
  {
    id: 1,
    nom: 'Margherita Classica',
    description: 'Sauce tomate, mozzarella, basilic frais',
    prixBase: 10.0,
    emoji: '🍕',
  },
  {
    id: 2,
    nom: 'Pepperoni Piccante',
    description: 'Sauce tomate, mozzarella, double pepperoni',
    prixBase: 12.5,
    emoji: '🌶️',
  },
  {
    id: 3,
    nom: 'Quatre Fromages',
    description: 'Mozzarella, gorgonzola, parmesan, chèvre',
    prixBase: 14.0,
    emoji: '🧀',
  },
  {
    id: 4,
    nom: 'Végétarienne du Jardin',
    description: 'Poivrons, champignons, olives, oignons',
    prixBase: 12.0,
    emoji: '🫑',
  },
];

const TAILLES = [
  { id: 1, nom: 'Petite', diametre: 'Ø 26 CM', supplement: 0.0 },
  { id: 2, nom: 'Moyenne', diametre: 'Ø 32 CM', supplement: 2.5 },
  { id: 3, nom: 'Grande', diametre: 'Ø 40 CM', supplement: 5.0 },
];

const PATES = [
  { id: 1, nom: 'Classique', supplement: 0.0 },
  { id: 2, nom: 'Fine', supplement: 0.0 },
  { id: 3, nom: 'Épaisse', supplement: 1.5 },
  { id: 4, nom: 'Sans gluten', supplement: 2.0 },
];

const GARNITURES = [
  { id: 1, nom: 'Extra Fromage', prix: 2.5 },
  { id: 2, nom: 'Jambon', prix: 2.0 },
  { id: 3, nom: 'Basilic frais', prix: 1.0 },
  { id: 4, nom: 'Pepperoni', prix: 2.5 },
];

const getLineId = (ligne) => {
  if (!ligne) return undefined;
  const directId =
    ligne.id ??
    ligne.idLignePanier ??
    ligne.idLigne ??
    ligne.itemId ??
    ligne.idPanierItem ??
    ligne.cartItemId ??
    ligne.lignePanierId;
  if (directId !== undefined && directId !== null) return directId;

  const dynamicKey = Object.keys(ligne).find(
    (k) =>
      (k.toLowerCase().startsWith('id') || k.toLowerCase().endsWith('id')) &&
      typeof ligne[k] !== 'object'
  );
  return dynamicKey ? ligne[dynamicKey] : undefined;
};

export default function PizzaCustomizer({
  userId,
  draftPizza,
  onSaveDraft,
  onCartUpdated,
}) {
  const [selectedPizza, setSelectedPizza] = useState(draftPizza?.idPizza || 1);
  const [selectedTaille, setSelectedTaille] = useState(draftPizza?.idTaille || 2);
  const [selectedPate, setSelectedPate] = useState(draftPizza?.idPate || 1);
  const [selectedGarnitures, setSelectedGarnitures] = useState(
    draftPizza?.garnitureIds || []
  );
  const [loading, setLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  useEffect(() => {
    if (draftPizza) {
      setSelectedPizza(draftPizza.idPizza);
      setSelectedTaille(draftPizza.idTaille);
      setSelectedPate(draftPizza.idPate);
      setSelectedGarnitures(draftPizza.garnitureIds || []);
    }
  }, [draftPizza]);

  const currentPizza = PIZZAS.find((p) => p.id === selectedPizza) || PIZZAS[0];
  const currentTaille = TAILLES.find((t) => t.id === selectedTaille) || TAILLES[1];
  const currentPate = PATES.find((p) => p.id === selectedPate) || PATES[0];

  const garnituresPrix = selectedGarnitures.reduce((sum, gId) => {
    const found = GARNITURES.find((g) => g.id === gId);
    return sum + (found ? found.prix : 0);
  }, 0);

  const totalPrice = (
    currentPizza.prixBase +
    currentTaille.supplement +
    currentPate.supplement +
    garnituresPrix
  ).toFixed(2);

  const toggleGarniture = (id) => {
    setSelectedGarnitures((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddToCart = async () => {
    setLoading(true);
    setToastMessage('');
    try {
      // Si l'utilisateur est revenu depuis le panier pour modifier, on remplace l'ancienne ligne
      if (draftPizza?.isEditing && draftPizza?.lastLineId !== undefined) {
        try {
          await CartService.removeItem(userId, draftPizza.lastLineId);
        } catch (_) {
          // Ignore si la ligne a déjà été supprimée
        }
      }

      const updatedCart = await CartService.addToCart(userId, {
        userId,
        idPizza: selectedPizza,
        pizzaId: selectedPizza,
        idTaille: selectedTaille,
        tailleId: selectedTaille,
        idPate: selectedPate,
        pateId: selectedPate,
        garnitureIds: selectedGarnitures,
        garnituresIds: selectedGarnitures,
        quantity: 1,
        quantite: 1,
      });

      const lignes = updatedCart?.lignes || updatedCart?.items || [];
      const newestLine = lignes[lignes.length - 1];

      if (typeof onSaveDraft === 'function') {
        onSaveDraft({
          idPizza: selectedPizza,
          idTaille: selectedTaille,
          idPate: selectedPate,
          garnitureIds: selectedGarnitures,
          lastLineId: getLineId(newestLine),
          isEditing: false,
        });
      }

      if (typeof onCartUpdated === 'function') {
        await onCartUpdated();
      }

      setToastMessage(
        draftPizza?.isEditing
          ? 'Pizza modifiée dans votre panier !'
          : 'Pizza ajoutée au panier !'
      );
      setTimeout(() => setToastMessage(''), 3000);
    } catch (err) {
      alert(err.message || "Erreur lors de l'ajout au panier");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="customizer-wrapper">
      <div className="page-header">
        <h1>
          {draftPizza?.isEditing ? 'MODIFIER VOTRE PIZZA' : 'COMPOSEZ VOTRE PIZZA'}
        </h1>
        <p>
          Choisissez une base, une taille, une pâte et des garnitures. Le prix se met à
          jour au fur et à mesure.
        </p>
      </div>

      <div className="customizer-grid">
        {/* Colonne de gauche : sélections */}
        <div className="options-column">
          {/* BASE */}
          <section className="option-card">
            <h3>BASE</h3>
            <div className="pizza-grid">
              {PIZZAS.map((pizza) => (
                <div
                  key={pizza.id}
                  className={`choice-box ${selectedPizza === pizza.id ? 'selected' : ''}`}
                  onClick={() => setSelectedPizza(pizza.id)}
                >
                  <div className="choice-emoji">{pizza.emoji}</div>
                  <div className="choice-title">{pizza.nom}</div>
                  <div className="choice-price">{pizza.prixBase.toFixed(2)} €</div>
                </div>
              ))}
            </div>
          </section>

          {/* TAILLE */}
          <section className="option-card">
            <div className="section-row">
              <h3>TAILLE</h3>
              <span className="hint-text">Une seule taille par pizza</span>
            </div>
            <div className="three-grid">
              {TAILLES.map((taille) => (
                <div
                  key={taille.id}
                  className={`choice-box ${selectedTaille === taille.id ? 'selected' : ''}`}
                  onClick={() => setSelectedTaille(taille.id)}
                >
                  <div className="choice-title">{taille.nom}</div>
                  <div className="choice-sub">{taille.diametre}</div>
                </div>
              ))}
            </div>
          </section>

          {/* PÂTE */}
          <section className="option-card">
            <h3>PÂTE</h3>
            <div className="four-grid">
              {PATES.map((pate) => (
                <div
                  key={pate.id}
                  className={`choice-box ${selectedPate === pate.id ? 'selected' : ''}`}
                  onClick={() => setSelectedPate(pate.id)}
                >
                  <div className="choice-title">{pate.nom}</div>
                  {pate.supplement > 0 && (
                    <div className="choice-price">+{pate.supplement.toFixed(2)} €</div>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* GARNITURES */}
          <section className="option-card">
            <h3>GARNITURES SUPPLÉMENTAIRES</h3>
            <div className="four-grid">
              {GARNITURES.map((g) => (
                <div
                  key={g.id}
                  className={`choice-box ${
                    selectedGarnitures.includes(g.id) ? 'selected' : ''
                  }`}
                  onClick={() => toggleGarniture(g.id)}
                >
                  <div className="choice-title">{g.nom}</div>
                  <div className="choice-price">+{g.prix.toFixed(2)} €</div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Colonne de droite : Aperçu clair */}
        <aside className="preview-card">
          <div className="preview-visual">
            <span className="preview-emoji">{currentPizza.emoji}</span>
          </div>

          <h2>{currentPizza.nom.toUpperCase()}</h2>
          <p className="preview-desc">
            {currentTaille.nom} • {currentPate.nom} • {currentPizza.description}
          </p>

          {selectedGarnitures.length > 0 && (
            <p className="preview-extras">
              +{' '}
              {selectedGarnitures
                .map((id) => GARNITURES.find((g) => g.id === id)?.nom)
                .filter(Boolean)
                .join(', ')}
            </p>
          )}

          <div className="preview-footer">
            <div>
              <span className="total-label">TOTAL</span>
              <div className="total-value">{totalPrice} €</div>
            </div>

            <button
              type="button"
              className="btn-primary"
              onClick={handleAddToCart}
              disabled={loading}
            >
              {loading
                ? 'EN COURS...'
                : draftPizza?.isEditing
                ? 'METTRE À JOUR'
                : 'AJOUTER AU PANIER'}
            </button>
          </div>

          {toastMessage && <div className="toast-success">{toastMessage}</div>}
        </aside>
      </div>
    </div>
  );
}