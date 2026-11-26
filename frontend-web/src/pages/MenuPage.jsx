import React from 'react';
import { getMenu } from '../services/pizzaService';
import { useFetch } from '../hooks/useFetch';
import PizzaCard from '../components/menu/PizzaCard';
import StatusView from '../components/common/StatusView';

export default function MenuPage() {
  const { data: pizzas, loading, error, reload } = useFetch(getMenu);

  if (loading || error) return <StatusView loading={loading} error={error} onRetry={reload} />;
  if (!pizzas?.length) return <p className="status">Aucune pizza disponible.</p>;

  return (
    <>
      <p className="eyebrow">Notre carte</p>
      <h1 className="title">NOTRE MENU</h1>
      <p className="subtitle">
        Choisissez une pizza pour voir sa composition, ses tailles et ses pâtes.
      </p>
      <div className="grid">
        {pizzas.map((p) => <PizzaCard key={p.id} pizza={p} />)}
      </div>
    </>
  );
}
