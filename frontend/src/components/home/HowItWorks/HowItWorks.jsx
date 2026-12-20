import { steps } from "../../../data/homeData";
import styles from "./HowItWorks.module.css";

export default function HowItWorks({ t }) {
  return (
    <section className={styles.section}>
      <div className={styles.heading}>
        <span>{t.homeStepsEyebrow}</span>
        <h2>{t.homeStepsTitle}</h2>
      </div>

      <div className={styles.grid}>
        {steps.map((step) => (
          <article className={styles.step} key={step.number}>
            <span className={styles.number}>{step.number}</span>
            <h3>{t[step.titleKey]}</h3>
            <p>{t[step.descriptionKey]}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
