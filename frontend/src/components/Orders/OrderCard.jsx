
import styles from "./OrderCard.module.css";

export default function OrderCard({ order }) {
  // Afficher la date en français
  const orderDate = new Date(order.date).toLocaleString(
    "fr-FR",
    {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }
  );

  // Couleur et texte du statut
  function getStatus(status) {
    if (status === "EN_PREPARATION") {
      return "En préparation";
    }

    if (status === "EN_LIVRAISON") {
      return "En livraison";
    }

    if (status === "TERMINEE") {
      return "Terminée";
    }

    return status;
  }

  return (
    <article className={styles.orderCard}>

      {/* En-tête de la commande */}
      <div className={styles.orderHeader}>

        <div>
          <p className={styles.orderReference}>
            {order.reference}
          </p>

          <p className={styles.orderDate}>
            {orderDate}
          </p>
        </div>

        <span className={styles.orderStatus}>
          ◷ {getStatus(order.status)}
        </span>

      </div>

      {/* Articles commandés */}
      <div className={styles.orderItems}>

        {order.items.map((item, index) => (
          <div
            className={styles.orderItem}
            key={index}
          >

            <div className={styles.itemDescription}>
              <p>
                {item.quantity} × {item.name}
              </p>

              <span>
                {item.size} · {item.dough}
              </span>
            </div>

            <span className={styles.itemPrice}>
              {item.price.toFixed(2)} $
            </span>

          </div>
        ))}

      </div>

      {/* Pied de la commande */}
      <div className={styles.orderFooter}>

        <strong className={styles.orderTotal}>
          {order.total.toFixed(2)} $
        </strong>

        <div className={styles.orderActions}>

          <button
            type="button"
            className={styles.reorderButton}
            onClick={() => alert("Fonctionnalité à réaliser")}
          >
            RECOMMANDER
          </button>

          <button
            type="button"
            className={styles.detailsButton}
            onClick={() => alert("Détails de la commande")}
          >
            SUIVRE
          </button>

        </div>

      </div>

    </article>
  );
}
