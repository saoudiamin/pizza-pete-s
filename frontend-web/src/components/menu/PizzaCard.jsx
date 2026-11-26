import React from 'react';
import { Link } from 'react-router-dom';
import { formatPrix } from '../../utils/format';

export default function PizzaCard({ pizza }) {
  return (
    <article className="card">
      <Link to={`/pizzas/${pizza.id}`} className="card-link">
        <div className="photo">
          <img src={pizza.imageUrl} alt={pizza.nom} />
        </div>
        <div className="card-body">
          <h3>{pizza.nom}</h3>
          <p>{pizza.description}</p>
          <span className="from">À partir de</span>
          <strong className="price">{formatPrix(pizza.prixBase)}</strong>
        </div>
      </Link>

      <div className="card-actions">
        <Link to={`/pizzas/${pizza.id}`} className="btn btn-small btn-outline">Voir la pizza</Link>
        <Link to={`/composer?base=${pizza.id}`} className="btn btn-small">Personnaliser</Link>
      </div>
    </article>
  );
}