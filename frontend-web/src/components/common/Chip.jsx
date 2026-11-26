import React from 'react';

export default function Chip({ label, unavailable = false }) {
  return (
    <span className={`chip ${unavailable ? 'unavailable' : ''}`}>
      {label}{unavailable && ' (indisponible)'}
    </span>
  );
}
