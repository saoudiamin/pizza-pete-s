import React from 'react';
import SelectableCard from '../common/SelectableCard';
import { formatSupplement } from '../../utils/format';

export default function DoughSelector({ pates, selectedId, onSelect }) {
  return (
    <div className="options">
      {pates.map((p) => (
        <SelectableCard key={p.id} selected={p.id === selectedId}
                        disabled={!p.disponible} onClick={() => onSelect(p.id)}>
          <strong>{p.nom}</strong>
          <small>{p.description}</small>
          <span className="opt-price">{formatSupplement(p.supplement)}</span>
          {!p.disponible && <em>Selon disponibilité</em>}
        </SelectableCard>
      ))}
    </div>
  );
}
