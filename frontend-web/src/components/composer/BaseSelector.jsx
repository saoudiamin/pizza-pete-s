import React from 'react';
import SelectableCard from '../common/SelectableCard';

export default function BaseSelector({ pizzas, selectedId, onSelect }) {
  return (
    <div className="options bases">
      {pizzas.map((p) => (
        <SelectableCard key={p.id} selected={p.id === selectedId} onClick={() => onSelect(p.id)}>
          <span className="thumb"><img src={p.imageUrl} alt="" /></span>
          <strong>{p.nom}</strong>
        </SelectableCard>
      ))}
    </div>
  );
}
