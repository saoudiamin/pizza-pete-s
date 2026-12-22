import styles from "./Footer.module.css";

export default function Footer({ onNavigate, t }) {
  return (
    <footer className={styles.footer}>
      <div className={styles.columns}>
        <div className={styles.brand}>
          <h2>PIZZA PETE'S</h2>
          <p>
            {t.homeFooterDescription}
          </p>
        </div>

        <div className={styles.links}>
          <h3>{t.homeFooterOrderTitle}</h3>
          <button onClick={() => onNavigate("menu")}>{t.homeFooterMenu}</button>
          <button onClick={() => onNavigate("composer")}>{t.homeFooterCompose}</button>
          <button onClick={() => onNavigate("panier")}>{t.homeFooterCart}</button>
          <button onClick={() => onNavigate("commandes")}>{t.homeFooterOrders}</button>
        </div>

        <div className={styles.links}>
          <h3>{t.homeFooterAccountTitle}</h3>
          <button onClick={() => onNavigate("profile")}>{t.homeFooterProfile}</button>
          <button onClick={() => onNavigate("login")}>{t.homeFooterLogin}</button>
          <button onClick={() => onNavigate("register")}>{t.homeFooterRegister}</button>
        </div>
      </div>

      <div className={styles.bottom}>
        {t.homeFooterCopyright}
      </div>
    </footer>
  );
}
