import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { getPizza } from '../services/pizzaService';
import { useFetch } from '../hooks/useFetch';
import { formatPrix, formatSupplement } from '../utils/format';
import StatusView from '../components/common/StatusView';
import Chip from '../components/common/Chip';
import OptionCard from '../components/common/OptionCard';

export default function PizzaDetailsPage() {
  const { id } = useParams();
  const { data: pizza, loading, error, reload } = useFetch(() => getPizza(id), [id]);

  const back = <Link to="/" className="back">← Retour au menu</Link>;

  if (loading || error) {
    return (
      <>
        {back}
        <StatusView loading={loading} error={error} onRetry={reload} />
      </>
    );
  }

  return (
    <>
      {back}
      <div className="details">
        <div className="photo big">
          <img src={pizza.imageUrl} alt={pizza.nom} />
        </div>

        <div className="info">
          <p className="eyebrow">Détails de la pizza</p>
          <h1 className="title">{pizza.nom.toUpperCase()}</h1>
          <p className="price-big">
            <span className="from">À partir de</span> {formatPrix(pizza.prixBase)}
          </p>
          <p className="subtitle">{pizza.description || 'Aucune description.'}</p>
          <div className="actions top">
            <Link to={`/composer?base=${pizza.id}`} className="btn btn-big">
              Personnaliser cette pizza
            </Link>
          </div>

          <h3 className="section">COMPOSITION</h3>
          <div className="chips">
            {pizza.garnitures.map((g) => (
              <Chip key={g.id} label={g.nom} unavailable={!g.disponible} />
            ))}
          </div>

          <h3 className="section">TAILLE</h3>
          <div className="options">
            {pizza.tailles.map((t) => (
              <OptionCard key={t.id} title={t.nom} subtitle={`Ø ${t.diametreCm} CM`}
                          price={formatPrix(t.prix)} />
            ))}
          </div>

          <h3 className="section">TYPE DE PÂTE</h3>
          <div className="options">
            {pizza.pates.map((p) => (
              <OptionCard key={p.id} title={p.nom} subtitle={p.description}
                          price={formatSupplement(p.supplement)}
                          note={!p.disponible ? 'Selon disponibilité' : null}
                          disabled={!p.disponible} />
            ))}
          </div>
        </div>
      </div>
    </>
  );
}