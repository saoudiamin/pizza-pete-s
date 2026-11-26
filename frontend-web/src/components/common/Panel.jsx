import React from 'react';

export default function Panel({ title, hint, children }) {
  return (
    <section className="panel">
      <div className="panel-head">
        <h3 className="section">{title}</h3>
        {hint && <small className="hint">{hint}</small>}
      </div>
      {children}
    </section>
  );
}
