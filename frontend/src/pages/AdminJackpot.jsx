import { useCallback, useEffect, useState } from "react";
import { addTokens, getLog, getSettings, saveSettings, searchUsers } from "../services/jackpotService.jsx";
import { fmt } from "../i18nAdmin.js";
import "./AdminJackpot.css";

export default function AdminJackpot({ t, lang }) {
  const [probability, setProbability] = useState("10");
  const [settingsMsg, setSettingsMsg] = useState(null);

  const [query, setQuery] = useState("");
  const [users, setUsers] = useState([]);
  const [searched, setSearched] = useState(false);
  const [amounts, setAmounts] = useState({}); // userId -> nombre de tokens à ajouter
  const [message, setMessage] = useState(null); // { type, text }
  const [log, setLog] = useState([]);

  const loadLog = useCallback(async () => {
    try {
      setLog(await getLog());
    } catch (e) {
      setMessage({ type: "error", text: e.message });
    }
  }, []);

  useEffect(() => {
    getSettings()
      .then((s) => setProbability(String(s.winProbability)))
      .catch((e) => setSettingsMsg({ type: "error", text: e.message }));
    loadLog();
  }, [loadLog]);

  const onSaveSettings = async (e) => {
    e.preventDefault();
    setSettingsMsg(null);
    try {
      const saved = await saveSettings(Number(probability));
      setProbability(String(saved.winProbability));
      setSettingsMsg({ type: "ok", key: "ajProbSaved", vars: { value: saved.winProbability } });
    } catch (err) {
      setSettingsMsg({ type: "error", text: err.message });
    }
  };

  const onSearch = async (e) => {
    e.preventDefault();
    setMessage(null);
    try {
      setUsers(await searchUsers(query));
      setSearched(true);
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    }
  };

  const onAdd = async (user) => {
    const amount = Number(amounts[user.id] || 1);
    setMessage(null);
    try {
      const updated = await addTokens(user.id, amount);
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      setMessage({
        type: "ok",
        key: "ajAdded",
        vars: { n: amount, email: updated.email, balance: updated.tokens },
      });
      loadLog();
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    }
  };

  // Un message est soit un texte brut (erreur du serveur), soit une clé de traduction
  const show = (m) => (m.key ? fmt(t[m.key], m.vars) : m.text);

  const reasonLabel = (row) => fmt(t[`ajReason_${row.reason}`] || row.reason, { code: row.orderCode || "" });

  return (
    <section className="page-container">
      <span className="eyebrow">{t.adminEyebrow}</span>
      <h1 className="page-title">{t.ajTitle}</h1>
      <p className="page-subtitle">{t.ajSubtitle}</p>

      <form className="aj-card aj-settings" onSubmit={onSaveSettings}>
        <h2>{t.ajProbTitle}</h2>
        <p className="aj-hint">{t.ajProbHint}</p>
        <div className="aj-row">
          <input
            type="number"
            min="0"
            max="100"
            step="0.1"
            required
            value={probability}
            onChange={(e) => setProbability(e.target.value)}
            aria-label={t.ajProbAria}
          />
          <span>%</span>
          <button type="submit" className="btn-burgundy btn-pill">{t.acSave}</button>
        </div>
        {settingsMsg && (
          <p className={settingsMsg.type === "ok" ? "feedback-success" : "feedback-error"}>
            {show(settingsMsg)}
          </p>
        )}
      </form>

      <div className="aj-card">
        <h2>{t.ajAddTitle}</h2>
        <form className="aj-row" onSubmit={onSearch}>
          <input
            type="text"
            placeholder={t.ajSearchPlaceholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label={t.ajSearchAria}
          />
          <button type="submit" className="btn-burgundy btn-pill" disabled={query.trim().length < 2}>
            {t.ajSearch}
          </button>
        </form>

        {message && (
          <p className={message.type === "ok" ? "feedback-success" : "feedback-error"} role="status">
            {show(message)}
          </p>
        )}

        {searched && users.length === 0 && <p className="aj-hint">{t.ajNone}</p>}

        {users.length > 0 && (
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>{t.ajColClient}</th>
                  <th>{t.ajColEmail}</th>
                  <th>{t.ajColPhone}</th>
                  <th>{t.ajColTokens}</th>
                  <th>{t.ajColAdd}</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}>
                    <td>{[u.firstName, u.lastName].filter(Boolean).join(" ") || "—"}</td>
                    <td>{u.email}</td>
                    <td>{u.phone || "—"}</td>
                    <td><strong>{u.tokens}</strong></td>
                    <td>
                      <div className="aj-add">
                        <input
                          type="number"
                          min="1"
                          max="1000"
                          value={amounts[u.id] ?? 1}
                          onChange={(e) => setAmounts((a) => ({ ...a, [u.id]: e.target.value }))}
                          aria-label={fmt(t.ajAmountAria, { email: u.email })}
                        />
                        <button type="button" className="btn-outline" onClick={() => onAdd(u)}>
                          {t.ajAddBtn}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="aj-card">
        <h2>{t.ajLogTitle}</h2>
        {log.length === 0 ? (
          <p className="aj-hint">{t.ajLogEmpty}</p>
        ) : (
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>{t.ajLogDate}</th>
                  <th>{t.ajColClient}</th>
                  <th>{t.ajLogDelta}</th>
                  <th>{t.ajLogReason}</th>
                  <th>{t.ajLogBy}</th>
                  <th>{t.ajLogBalance}</th>
                </tr>
              </thead>
              <tbody>
                {log.map((row, i) => (
                  <tr key={i}>
                    <td>{new Date(row.createdAt).toLocaleString(lang)}</td>
                    <td>{row.userEmail}</td>
                    <td dir="ltr" className={row.delta > 0 ? "aj-plus" : "aj-minus"}>
                      {row.delta > 0 ? `+${row.delta}` : row.delta}
                    </td>
                    <td>{reasonLabel(row)}</td>
                    <td>{row.adminEmail || "—"}</td>
                    <td>{row.balanceAfter}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
