import React from 'react';


export default function StatusView({ loading, error, onRetry }) {
  if (loading) return <p className="status">Chargement...</p>;
  if (error) {
    return (
      <div className="status error">
        <p>{error}</p>
        {onRetry && <button className="btn" onClick={onRetry}>Réessayer</button>}
      </div>
    );
  }
  return null;
}
