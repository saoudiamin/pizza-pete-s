import React from 'react';
import SelectableCard from '../common/SelectableCard';
import { formatPrix } from '../../utils/format';

export default function SizeSelector({ tailles, selectedId, onSelect }) {
  return (
    <div className="options">
      {tailles.map((t) => (
        <SelectableCard key={t.id} selected={t.id === selectedId} onClick={() => onSelect(t.id)}>
          <strong>{t.nom}</strong>
          <small>Ø {t.diametreCm} CM</small>
          <span className="opt-price">{formatPrix(t.prix)}</span>
        </SelectableCard>
      ))}
    </div>
  );
}
