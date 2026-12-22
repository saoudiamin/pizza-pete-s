import { useState } from "react";
import { fmt } from "../i18nAdmin";
import { st } from "../i18nPages";

const STATUS_LIST = ["ALL", "PENDING", "PREPARING", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED", "IN_CART"];
// Statuts que l'administrateur peut attribuer à une commande
const CHANGEABLE = ["PENDING", "PREPARING", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED"];
// Le back refuse de modifier ces commandes
const LOCKED = ["DELIVERED", "CANCELLED", "IN_CART"];

export default function AdminOrders({ t, orders, onFilterStatus, onChangeStatus, currency = "DT" }) {
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");

  const filtered = orders.filter((o) =>
    o.orderCode.toUpperCase().includes(search.trim().toUpperCase())
  );

  return (
    <section className="page-container">
      <span className="eyebrow">{t.aoEyebrow}</span>
      <h1 className="page-title">{t.aoTitle}</h1>
      <p className="page-subtitle">
        {t.aoSubtitle}
      </p>

      <div className="orders-toolbar">
        <div className="tab-pills">
          {STATUS_LIST.map((stt) => (
            <button
              key={stt}
              type="button"
              className={`pill-tab ${statusFilter === stt ? "active" : ""}`}
              onClick={() => {
                setStatusFilter(stt);
                onFilterStatus(stt);
              }}
            >
              {stt === "ALL" ? t.aoAll : st(t, stt)}
            </button>
          ))}
        </div>

        <input
          type="text"
          className="search-input"
          placeholder={t.search}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="pp-card table-wrap">
        {filtered.length === 0 ? (
          <p className="muted-text">{t.aoNone}</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>{t.aoCode}</th>
                <th>{t.aoItems}</th>
                <th>{t.aoTotal}</th>
                <th>{t.aoUpdated}</th>
                <th>{t.aoStatus}</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((ord) => {
                const availableItems = (ord.items || []).filter((i) => i.available);
                const total = availableItems.reduce(
                  (s, i) => s + i.unitPrice * i.quantity,
                  0
                );
                const locked = LOCKED.includes(ord.status) || !onChangeStatus;
                return (
                  <tr key={ord.id}>
                    <td>
                      <strong>#{ord.orderCode}</strong>
                    </td>
                    <td>{fmt(t.aoCount, { n: availableItems.length })}</td>
                    <td>
                      {total.toFixed(2)} {currency}
                    </td>
                    <td>
                      {ord.updatedAt
                        ? new Date(ord.updatedAt).toLocaleString(t.locale)
                        : "-"}
                    </td>
                    <td>
                      {locked ? (
                        <span className="status-pill">{st(t, ord.status)}</span>
                      ) : (
                        <select
                          className="search-input"
                          value={ord.status}
                          onChange={(e) => onChangeStatus(ord.orderCode, e.target.value)}
                        >
                          {CHANGEABLE.map((s) => (
                            <option key={s} value={s}>
                              {st(t, s)}
                            </option>
                          ))}
                        </select>
                      )}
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
