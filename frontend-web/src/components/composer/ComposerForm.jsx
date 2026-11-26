import React, { useEffect, useMemo, useState } from 'react';
import { getPizza } from '../../services/pizzaService';
import { validateComposition } from '../../services/compositionService';
import { saveComposition } from '../../services/cartBridge';
import { useFetch } from '../../hooks/useFetch';
import { useComposer } from '../../hooks/useComposer';
import { computeComposition } from '../../utils/composition';
import { pickRandom, pickSurprise } from '../../utils/surprise';
import Panel from '../common/Panel';
import StatusView from '../common/StatusView';
import BaseSelector from './BaseSelector';
import SizeSelector from './SizeSelector';
import DoughSelector from './DoughSelector';
import ToppingSelector from './ToppingSelector';
import SurpriseBanner from './SurpriseBanner';
import SummaryPanel from './SummaryPanel';

export default function ComposerForm({ pizzas, garnitures, initialBaseId }) {
  const startId = pizzas.some((p) => p.id === initialBaseId) ? initialBaseId : pizzas[0].id;
  const { state, actions } = useComposer(startId);
  const { data: base, loading, error, reload } = useFetch(() => getPizza(state.baseId), [state.baseId]);

  const [status, setStatus] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [surpriseBusy, setSurpriseBusy] = useState(false);

  const ready = Boolean(base) && !loading && base.id === state.baseId;
  const composition = useMemo(
    () => (ready ? computeComposition(base, garnitures, state) : null),
    [ready, base, garnitures, state]
  );

  useEffect(() => { setStatus(null); }, [state]);

  const handleSubmit = async () => {
    setSubmitting(true);
    setStatus(null);
    try {
      const result = await validateComposition(composition.payload);  
      saveComposition(result);
      setStatus({ type: 'ok', text: `✔ Ajouté au panier : ${result.quantite} × ${result.pizzaNom} (${composition.resume})` });
    } catch (e) {
      setStatus({ type: 'error', text: e.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSurprise = async () => {
    setSurpriseBusy(true);
    try {
      const details = await getPizza(pickRandom(pizzas).id);
      actions.applySurprise(pickSurprise(details, garnitures));
    } catch (e) {
      setStatus({ type: 'error', text: e.message });
    } finally {
      setSurpriseBusy(false);
    }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <p className="eyebrow">Personnaliser une pizza</p>
          <h1 className="title">COMPOSEZ VOTRE PIZZA</h1>
        </div>
        <div className="head-actions">
          <button type="button" className="btn btn-outline" onClick={handleSurprise} disabled={surpriseBusy}>
            ✨ Surprise me
          </button>
          <button type="button" className="btn btn-outline" disabled title="Page du panier ">
            🛒 Mon panier
          </button>
        </div>
      </div>

      {ready && state.surprise && (
        <SurpriseBanner text={`${base.nom} · ${composition.resume}`}
                        onRetry={handleSurprise} busy={surpriseBusy} />
      )}

      <div className="composer">
        <div className="composer-options">
          <Panel title="BASE">
            <BaseSelector pizzas={pizzas} selectedId={state.baseId} onSelect={actions.selectBase} />
          </Panel>

          {ready ? (
            <>
              <Panel title="TAILLE" hint="Une seule taille par pizza">
                <SizeSelector tailles={base.tailles} selectedId={composition.taille.id}
                              onSelect={actions.selectTaille} />
              </Panel>
              <Panel title="TYPE DE PÂTE" hint="Selon la disponibilité">
                <DoughSelector pates={base.pates} selectedId={composition.pate.id}
                              onSelect={actions.selectPate} />
              </Panel>
              <Panel title="GARNITURES" hint="Cliquez pour ajouter ou retirer">
                <ToppingSelector toppings={composition.toppings} onToggle={actions.toggleTopping} />
              </Panel>
            </>
          ) : (
            <StatusView loading={loading} error={error} onRetry={reload} />
          )}
        </div>

        {ready && (
          <SummaryPanel base={base} composition={composition} qty={state.qty}
                        onQty={actions.setQty} onSubmit={handleSubmit}
                        submitting={submitting} status={status} />
        )}
      </div>
    </>
  );
}
