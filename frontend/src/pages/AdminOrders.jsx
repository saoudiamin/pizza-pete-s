import { useState } from "react";

const STATUS_LIST = ["ALL", "PENDING", "PREPARING", "DELIVERED", "IN_CART"];

export default function AdminOrders({ orders, onFilterStatus, currency = "DT" }) {
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  const filtered = orders.filter((o) =>
    o.orderCode.toUpperCase().includes(search.trim().toUpperCase())
  );

  return (
    <section className="page-container">
      <span className="eyebrow">ESPACE ADMIN</span>
      <h1 className="page-title">STATUT DES COMMANDES</h1>
      <p className="page-subtitle">
        Consultez et filtrez en temps réel l&apos;état de toutes les commandes clients.
      </p>

      <div className="orders-toolbar">
        <div className="tab-pills">
          {STATUS_LIST.map((st) => (
            <button
              key={st}
              type="button"
              className={`pill-tab ${statusFilter === st ? "active" : ""}`}
              onClick={() => {
                setStatusFilter(st);
                onFilterStatus(st);
              }}
            >
              {st === "ALL" ? "Tous" : st}
            </button>
          ))}
        </div>

        <input
          type="text"
          className="search-input"
          placeholder="Rechercher par code (ex: CMD-001)"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="pp-card table-wrap">
        {filtered.length === 0 ? (
          <p className="muted-text">Aucune commande trouvée.</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Articles</th>
                <th>Total</th>
                <th>Dernière MAJ</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((ord) => {
                const availableItems = (ord.items || []).filter((i) => i.available);
                const total = availableItems.reduce(
                  (s, i) => s + i.unitPrice * i.quantity,
                  0
                );
                return (
                  <tr key={ord.id}>
                    <td>
                      <strong>#{ord.orderCode}</strong>
                    </td>
                    <td>{availableItems.length} article(s)</td>
                    <td>
                      {total.toFixed(2)} {currency}
                    </td>
                    <td>
                      {ord.updatedAt
                        ? new Date(ord.updatedAt).toLocaleString("fr-FR")
                        : "-"}
                    </td>
                    <td>
                      <span className="status-pill">{ord.status}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}