import React from 'react';


export default function OptionCard({ title, subtitle, price, note, disabled = false }) {
  return (
    <div className={`option ${disabled ? 'off' : ''}`}>
      <strong>{title}</strong>
      {subtitle && <small>{subtitle}</small>}
      <span className="opt-price">{price}</span>
      {note && <em>{note}</em>}
    </div>
  );
}
