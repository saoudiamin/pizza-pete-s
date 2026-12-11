import { useCallback, useEffect, useState } from "react";
import { createItem, deleteItem, listItems, updateItem } from "../services/adminService.jsx";
import { fmt } from "../i18nAdmin.js";
import "./AdminCatalogue.css";

// Chaque onglet décrit ses colonnes, ses champs et la conversion du formulaire vers l'API.
// Les libellés sont des clés de traduction (voir i18nAdmin.js) ; format(valeur, t) met en forme une cellule.
const yesNo = (v, t) => (v ? t.acYes : t.acNo);

const KINDS = {
  pizzas: {
    tab: "acPizzas",
    add: "acAddPizza",
    one: "acOnePizza",
    columns: [
      ["name", "acColName"],
      ["basePrice", "acColBasePrice", (v) => `${Number(v).toFixed(2)} DT`],
      ["toppingIds", "acColToppings", (v) => (v || []).length],
      ["available", "acColVisible", yesNo],
    ],
    fields: [
      ["name", "acFieldName", "text", true],
      ["description", "acFieldDescription", "textarea"],
      ["basePrice", "acFieldBasePrice", "number", true],
      ["imageUrl", "acFieldImage", "text"],
    ],
    empty: { name: "", description: "", basePrice: "", imageUrl: "", available: true, toppingIds: [] },
    toPayload: (f) => ({
      name: f.name,
      description: f.description,
      basePrice: Number(f.basePrice),
      imageUrl: f.imageUrl,
      available: f.available,
      toppingIds: f.toppingIds,
    }),
  },
  sizes: {
    tab: "acSizes",
    add: "acAddSize",
    one: "acOneSize",
    columns: [
      ["name", "acColName"],
      ["coefficient", "acColCoef", (v) => `× ${Number(v).toFixed(2)}`],
      ["diameterCm", "acColDiameter", (v) => (v ? `${v} cm` : "—")],
    ],
    fields: [
      ["name", "acFieldName", "text", true],
      ["coefficient", "acFieldCoef", "number", true],
      ["diameterCm", "acFieldDiameter", "number"],
    ],
    empty: { name: "", coefficient: "1.00", diameterCm: "" },
    toPayload: (f) => ({
      name: f.name,
      coefficient: Number(f.coefficient),
      diameterCm: f.diameterCm === "" ? null : Number(f.diameterCm),
    }),
  },
  doughs: {
    tab: "acDoughs",
    add: "acAddDough",
    one: "acOneDough",
    columns: [
      ["name", "acColName"],
      ["description", "acColDescription", (v) => v || "—"],
      ["supplement", "acColSupplement", (v) => `+ ${Number(v).toFixed(2)} DT`],
      ["available", "acColAvailable", yesNo],
    ],
    fields: [
      ["name", "acFieldName", "text", true],
      ["description", "acFieldDescription", "text"],
      ["supplement", "acFieldSupplement", "number", true],
    ],
    empty: { name: "", description: "", supplement: "0.00", available: true },
    toPayload: (f) => ({
      name: f.name,
      description: f.description,
      supplement: Number(f.supplement),
      available: f.available,
    }),
  },
  toppings: {
    tab: "acToppings",
    add: "acAddTopping",
    one: "acOneTopping",
    columns: [
      ["name", "acColName"],
      ["price", "acColPrice", (v) => `${Number(v).toFixed(2)} DT`],
      ["available", "acColAvailable", yesNo],
    ],
    fields: [
      ["name", "acFieldName", "text", true],
      ["price", "acFieldPrice", "number", true],
    ],
    empty: { name: "", price: "0.00", available: true },
    toPayload: (f) => ({ name: f.name, price: Number(f.price), available: f.available }),
  },
};

export default function AdminCatalogue({ t }) {
  const [kind, setKind] = useState("pizzas");
  const [items, setItems] = useState([]);
  const [toppings, setToppings] = useState([]);
  const [form, setForm] = useState(KINDS.pizzas.empty);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState(null); // { type: "ok" | "error", text }
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const cfg = KINDS[kind];

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await listItems(kind));
      if (kind === "pizzas") setToppings(await listItems("toppings"));
    } catch (e) {
      setMessage({ type: "error", text: e.message });
    } finally {
      setLoading(false);
    }
  }, [kind]);

  useEffect(() => {
    load();
  }, [load]);

  const switchKind = (k) => {
    setKind(k);
    setShowForm(false);
    setEditingId(null);
    setMessage(null);
    setForm(KINDS[k].empty);
  };

  const startCreate = () => {
    setEditingId(null);
    setForm(cfg.empty);
    setShowForm(true);
    setMessage(null);
  };

  const startEdit = (item) => {
    const next = { ...cfg.empty };
    Object.keys(next).forEach((key) => {
      const v = item[key];
      next[key] = v === null || v === undefined ? cfg.empty[key] : v;
    });
    setEditingId(item.id);
    setForm(next);
    setShowForm(true);
    setMessage(null);
  };

  const onField = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const toggleTopping = (id) =>
    setForm((f) => ({
      ...f,
      toppingIds: f.toppingIds.includes(id)
        ? f.toppingIds.filter((x) => x !== id)
        : [...f.toppingIds, id],
    }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const payload = cfg.toPayload(form);
      if (editingId) await updateItem(kind, editingId, payload);
      else await createItem(kind, payload);
      setShowForm(false);
      setEditingId(null);
      setMessage({ type: "ok", key: editingId ? "acSaved" : "acCreated" });
      await load();
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async (item) => {
    const question = kind === "pizzas" ? t.acConfirmDeletePizza : t.acConfirmDelete;
    if (!window.confirm(fmt(question, { name: item.name }))) return;
    setMessage(null);
    try {
      await deleteItem(kind, item.id);
      setMessage({ type: "ok", key: "acDeleted" });
      await load();
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    }
  };

  return (
    <section className="page-container">
      <span className="eyebrow">{t.adminEyebrow}</span>
      <h1 className="page-title">{t.acTitle}</h1>
      <p className="page-subtitle">{t.acSubtitle}</p>

      <div className="orders-toolbar">
        <div className="tab-pills">
          {Object.entries(KINDS).map(([k, c]) => (
            <button
              key={k}
              type="button"
              className={`pill-tab ${kind === k ? "active" : ""}`}
              onClick={() => switchKind(k)}
            >
              {t[c.tab]}
            </button>
          ))}
        </div>
        <button type="button" className="btn-burgundy btn-pill" onClick={startCreate}>
          {t[cfg.add]}
        </button>
      </div>

      {message && (
        <p className={message.type === "ok" ? "feedback-success" : "feedback-error"} role="status">
          {message.key ? t[message.key] : message.text}
        </p>
      )}

      {showForm && (
        <form className="adm-card adm-form" onSubmit={onSubmit}>
          <h2 className="adm-form-title">
            {editingId ? t.acEdit : t.acNew} · {t[cfg.one]}
          </h2>

          {cfg.fields.map(([key, labelKey, type, required]) => (
            <label key={key} className="adm-field">
              <span>{t[labelKey]}</span>
              {type === "textarea" ? (
                <textarea
                  rows={3}
                  value={form[key]}
                  onChange={(e) => onField(key, e.target.value)}
                />
              ) : (
                <input
                  type={type}
                  step={type === "number" ? "0.01" : undefined}
                  min={type === "number" ? "0" : undefined}
                  required={required}
                  value={form[key]}
                  onChange={(e) => onField(key, e.target.value)}
                />
              )}
            </label>
          ))}

          {kind === "pizzas" && (
            <fieldset className="adm-field adm-toppings">
              <legend>{t.acRecipe}</legend>
              <div className="adm-check-grid">
                {toppings.map((tp) => (
                  <label key={tp.id} className="adm-check">
                    <input
                      type="checkbox"
                      checked={form.toppingIds.includes(tp.id)}
                      onChange={() => toggleTopping(tp.id)}
                    />
                    <span>{tp.name}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          {"available" in cfg.empty && (
            <label className="adm-check">
              <input
                type="checkbox"
                checked={form.available}
                onChange={(e) => onField("available", e.target.checked)}
              />
              <span>{t.acAvailableLabel}</span>
            </label>
          )}

          <div className="adm-actions">
            <button type="submit" className="btn-burgundy btn-pill" disabled={saving}>
              {saving ? t.acSaving : t.acSave}
            </button>
            <button type="button" className="btn-outline" onClick={() => setShowForm(false)}>
              {t.acCancel}
            </button>
          </div>
        </form>
      )}

      <div className="adm-card table-wrap">
        {loading ? (
          <p className="adm-empty">{t.acLoading}</p>
        ) : items.length === 0 ? (
          <p className="adm-empty">{t.acEmpty}</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                {cfg.columns.map(([key, labelKey]) => (
                  <th key={key}>{t[labelKey]}</th>
                ))}
                <th />
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  {cfg.columns.map(([key, , format]) => (
                    <td key={key}>{format ? format(item[key], t) : item[key]}</td>
                  ))}
                  <td className="adm-row-actions">
                    <button type="button" className="btn-ghost" onClick={() => startEdit(item)}>
                      {t.acEditBtn}
                    </button>
                    <button type="button" className="btn-ghost adm-danger" onClick={() => onDelete(item)}>
                      {t.acDeleteBtn}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
