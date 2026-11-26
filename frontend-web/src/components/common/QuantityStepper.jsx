import React from 'react';

export default function QuantityStepper({ value, onChange }) {
  return (
    <div className="qty">
      <button type="button" onClick={() => onChange(value - 1)} aria-label="Diminuer la quantité">−</button>
      <span>{value}</span>
      <button type="button" onClick={() => onChange(value + 1)} aria-label="Augmenter la quantité">+</button>
    </div>
  );
}
