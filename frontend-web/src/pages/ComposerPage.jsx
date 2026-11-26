import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { getMenu } from '../services/pizzaService';
import { getGarnitures } from '../services/compositionService';
import { useFetch } from '../hooks/useFetch';
import StatusView from '../components/common/StatusView';
import ComposerForm from '../components/composer/ComposerForm';

export default function ComposerPage() {
  const [params] = useSearchParams();
  const menu = useFetch(getMenu);
  const garnitures = useFetch(getGarnitures);

  const loading = menu.loading || garnitures.loading;
  const error = menu.error || garnitures.error;
  const retry = () => { menu.reload(); garnitures.reload(); };

  if (loading || error) return <StatusView loading={loading} error={error} onRetry={retry} />;
  if (!menu.data?.length) return <p className="status">Aucune pizza disponible.</p>;

  return (
    <ComposerForm
      pizzas={menu.data}
      garnitures={garnitures.data}
      initialBaseId={Number(params.get('base')) || null}
    />
  );
}
