import React from 'react';

export default function SurpriseBanner({ text, onRetry, busy }) {
  return (
    <section className="proposal">
      <div>
        <p className="eyebrow">Proposition surprise</p>
        <p className="proposal-text">{text}</p>
      </div>
      <button type="button" className="btn btn-outline" onClick={onRetry} disabled={busy}>
        ↻ Relancer la surprise
      </button>
    </section>
  );
}
