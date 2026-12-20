import styles from "./HeroSection.module.css";

const pizzaHero =
  "https://media.base44.com/images/public/6ada72f32a6ec6ec2f07d69f/cad4fd71d_generated_image.png";

export default function HeroSection({ t, onGoToComposer, onGoToMenu }) {
  return (
    <section className={styles.hero}>
      <div className={styles.content}>
        <span className={styles.eyebrow}>{t.homeHeroEyebrow}</span>

        <h1>
          {t.homeHeroLine1}
          <br />
          <span>{t.homeHeroLine2}</span>
        </h1>

        <p>{t.homeHeroText}</p>

        <div className={styles.actions}>
          <button onClick={onGoToComposer}>
            {t.homeComposeCta}
          </button>

          <button className={styles.secondary} onClick={onGoToMenu}>
            {t.homeMenuCta}
          </button>
        </div>
      </div>

      <div className={styles.visual}>
        <div className={styles.circle}></div>

        <span className={`${styles.particle} ${styles.particleOne}`}>✦</span>
        <span className={`${styles.particle} ${styles.particleTwo}`}>✧</span>
        <span className={`${styles.particle} ${styles.particleThree}`}>✦</span>

        <img
          src={pizzaHero}
          alt={t.homeHeroAlt}
          className={styles.pizza}
        />
      </div>
    </section>
  );
}
