import React from 'react';


export default function SelectableCard({ selected, disabled, onClick, children }) {
  return (
    <button
      type="button"
      className={`option selectable ${selected ? 'active' : ''}`}
      aria-pressed={selected}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
