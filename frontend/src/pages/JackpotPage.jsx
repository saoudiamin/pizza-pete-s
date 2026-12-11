import { useCallback, useEffect, useRef, useState } from "react";
import { getJackpot, spin } from "../services/jackpotService.jsx";
import { fmt } from "../i18nAdmin.js";
import "./JackpotPage.css";

const EMOJI = {
  PIZZA: "🍕",
  TOMATO: "🍅",
  CHEESE: "🧀",
  MUSHROOM: "🍄",
  OLIVE: "🫒",
  PEPPER: "🌶️",
};
const ALL_SYMBOLS = Object.keys(EMOJI);
const STOP_AT_MS = [900, 1400, 1900]; // arrêt des 3 rouleaux, l'un après l'autre

const randomSymbol = () => ALL_SYMBOLS[Math.floor(Math.random() * ALL_SYMBOLS.length)];

export default function JackpotPage({ t, isConnected, onConnectClick, onCartUpdated, onGoToCart }) {
  const [tokens, setTokens] = useState(0);
  const [history, setHistory] = useState([]);
  const [reels, setReels] = useState(["PIZZA", "PIZZA", "PIZZA"]);
  const [spinning, setSpinning] = useState([false, false, false]);
  const [result, setResult] = useState(null); // { won, prizePizzaName }
  const [error, setError] = useState("");
  const timers = useRef([]);
  // Lisible par le ticker sans le recréer à chaque rendu
  const spinningRef = useRef([false, false, false]);

  const busy = spinning.some(Boolean);

  const clearTimers = () => {
    timers.current.forEach((t) => clearTimeout(t)); // clearTimeout efface aussi les intervalles
    timers.current = [];
  };

  const refresh = useCallback(async () => {
    try {
      const data = await getJackpot();
      setTokens(data.tokens);
      setHistory(data.history || []);
    } catch (e) {
      setError(e.message);
    }
  }, []);

  useEffect(() => {
    if (isConnected) refresh();
    return clearTimers;
  }, [isConnected, refresh]);

  const play = async () => {
    if (busy || tokens < 1) return;
    setError("");
    setResult(null);
    setSpinning([true, true, true]);

    // Les rouleaux tournent pendant que le serveur décide du résultat
    const ticker = setInterval(() => {
      setReels((prev) => prev.map((s, i) => (spinningRef.current[i] ? randomSymbol() : s)));
    }, 90);
    timers.current.push(ticker);
    spinningRef.current = [true, true, true];

    let outcome;
    try {
      outcome = await spin();
    } catch (e) {
      clearTimers();
      spinningRef.current = [false, false, false];
      setSpinning([false, false, false]);
      setError(e.message);
      return;
    }

    outcome.symbols.forEach((symbol, i) => {
      const t = setTimeout(() => {
        spinningRef.current[i] = false;
        setSpinning((prev) => prev.map((v, j) => (j === i ? false : v)));
        setReels((prev) => prev.map((s, j) => (j === i ? symbol : s)));
        if (i === 2) {
          clearInterval(ticker);
          setTokens(outcome.tokensLeft);
          setResult({ won: outcome.won, prizePizzaName: outcome.prizePizzaName });
          refresh();
          if (outcome.won && onCartUpdated) onCartUpdated();
        }
      }, STOP_AT_MS[i]);
      timers.current.push(t);
    });
  };

  if (!isConnected) {
    return (
      <section className="page-container narrow-container jp-center">
        <span className="eyebrow">{t.jpEyebrow}</span>
        <h1 className="page-title">{t.jpGuestTitle}</h1>
        <p className="page-subtitle">{t.jpGuestText}</p>
        <button type="button" className="btn-burgundy btn-pill jp-cta" onClick={onConnectClick}>
          {t.login}
        </button>
      </section>
    );
  }

  return (
    <section className="page-container narrow-container">
      <span className="eyebrow">{t.jpEyebrow}</span>
      <h1 className="page-title">{t.jpTitle}</h1>
      <p className="page-subtitle">{t.jpIntro}</p>

      <div className="jp-machine" aria-label={t.jpMachine}>
        <div className="jp-reels">
          {reels.map((symbol, i) => (
            <div key={i} className={`jp-reel ${spinning[i] ? "spinning" : ""}`} aria-hidden="true">
              <span>{EMOJI[symbol]}</span>
            </div>
          ))}
        </div>

        <div className="jp-tokens">
          <strong>{tokens}</strong> {tokens > 1 ? t.jpTokens : t.jpToken}
        </div>

        <button
          type="button"
          className="btn-burgundy btn-pill jp-cta"
          onClick={play}
          disabled={busy || tokens < 1}
        >
          {busy ? t.jpSpinning : t.jpSpin}
        </button>

        <div className="jp-feedback" role="status" aria-live="polite">
          {result?.won && (
            <p className="jp-win">
              {fmt(t.jpWin, { pizza: result.prizePizzaName })}{" "}
              {onGoToCart && (
                <button type="button" className="btn-ghost" onClick={onGoToCart}>
                  {t.jpSeeCart}
                </button>
              )}
            </p>
          )}
          {result && !result.won && <p className="jp-lose">{t.jpLose}</p>}
          {!result && !busy && tokens < 1 && (
            <p className="jp-lose">{t.jpNoToken}</p>
          )}
          {error && <p className="feedback-error">{error}</p>}
        </div>
      </div>

      <div className="jp-rules">
        <h2>{t.jpRulesTitle}</h2>
        <ul>
          <li>{t.jpRule1}</li>
          <li>{t.jpRule2}</li>
        </ul>
      </div>

      {history.length > 0 && (
        <div className="jp-history">
          <h2>{t.jpHistoryTitle}</h2>
          <ul>
            {history.map((h, i) => (
              <li key={i}>
                <span>{h.symbols.map((s) => EMOJI[s] || "?").join(" ")}</span>
                <span className={h.won ? "jp-win-tag" : ""}>
                  {h.won ? fmt(t.jpWon, { pizza: h.prizePizzaName }) : t.jpLost}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
