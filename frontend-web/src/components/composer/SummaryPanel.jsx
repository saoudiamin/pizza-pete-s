import React from 'react';
import QuantityStepper from '../common/QuantityStepper';
import { formatPrix } from '../../utils/format';

export default function SummaryPanel({ base, composition, qty, onQty, onSubmit, submitting, status }) {
  return (
    <aside className="summary">
      <div className="photo"><img src={base.imageUrl} alt={base.nom} /></div>
      <h3 className="section">{base.nom.toUpperCase()}</h3>
      <p className="summary-text">{composition.resume}</p>

      <div className="buy">
        <QuantityStepper value={qty} onChange={onQty} />
        <div className="buy-total">
          <small>TOTAL</small>
          <strong>{formatPrix(composition.total)}</strong>
        </div>
      </div>

      <button type="button" className="btn btn-big btn-block" onClick={onSubmit} disabled={submitting}>
        {submitting ? 'Validation...' : '🛒 Ajouter au panier'}
      </button>
      <p className="hint">Le prix total du panier se recalcule automatiquement à chaque ajout.</p>

      {status && (
        <p className={status.type === 'ok' ? 'ok' : 'error-text'} role="status">{status.text}</p>
      )}
    </aside>
  );
}
