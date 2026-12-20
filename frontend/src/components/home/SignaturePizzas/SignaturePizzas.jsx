import { signaturePizzas } from "../../../data/homeData";
import styles from "./SignaturePizzas.module.css";

export default function SignaturePizzas({ t }) {
  return (
    <section className={styles.section}>
      <div className={styles.heading}>
        <span>{t.homeSignaturesEyebrow}</span>
        <h2>{t.homeSignaturesTitle}</h2>
        <p>{t.homeSignaturesSubtitle}</p>
      </div>

      <div className={styles.grid}>
        {signaturePizzas.map((pizza) => (
          <article className={styles.card} key={pizza.id}>
            <img src={pizza.image} alt={t[pizza.nameKey]} />

            <div className={styles.info}>
              <h3>{t[pizza.nameKey]}</h3>
              <p>{t[pizza.descriptionKey]}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
