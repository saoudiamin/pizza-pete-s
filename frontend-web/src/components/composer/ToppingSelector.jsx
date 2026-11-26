import React from 'react';
import { formatPrix } from '../../utils/format';

function label(t) {
  if (t.inBase) return t.active ? 'inclus' : 'retiré';
  return t.active ? `+${formatPrix(t.prix)}` : formatPrix(t.prix);
}

export default function ToppingSelector({ toppings, onToggle }) {
  return (
    <div className="chips">
      {toppings.map((t) => {
        const bloque = !t.disponible && !t.inBase && !t.active;
        return (
          <button key={t.id} type="button" disabled={bloque}
                  className={`chip toggle ${t.active ? 'on' : ''}`}
                  aria-pressed={t.active} onClick={() => onToggle(t.id)}>
            {t.nom} <small>{bloque ? 'indisponible' : label(t)}</small>
          </button>
        );
      })}
    </div>
  );
}
