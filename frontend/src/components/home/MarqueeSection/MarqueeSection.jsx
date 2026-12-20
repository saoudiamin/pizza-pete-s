import styles from "./MarqueeSection.module.css";

export default function MarqueeSection({ t }) {
  return (
    <div className={styles.marquee}>
      <div className={styles.track}>
        <span>{t.homeMarquee} {t.homeMarquee}</span>
      </div>
    </div>
  );
}
