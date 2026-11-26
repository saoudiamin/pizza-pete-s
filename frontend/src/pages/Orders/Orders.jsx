
import { useState } from "react";

import useAuth from "../../context/Authentification/UseAuth.jsx";

import OrderCard from "../../components/Orders/OrderCard.jsx";
import ProfileCard from "../../components/Orders/ProfileCard.jsx";

import styles from "./Orders.module.css";

// Données temporaires pour construire l'interface PP-71
const sampleOrders = [
  {
    id: 1,
    reference: "PP-989326",
    date: "2026-11-18T21:39:00",
    status: "EN_PREPARATION",
    total: 23.5,
    items: [
      {
        name: "Quatre Fromages",
        quantity: 1,
        size: "Grande",
        dough: "Fine",
        price: 23.5,
      },
    ],
  },
  {
    id: 2,
    reference: "PP-778473",
    date: "2026-11-18T21:36:00",
    status: "EN_PREPARATION",
    total: 14.5,
    items: [
      {
        name: "Margherita",
        quantity: 1,
        size: "Moyenne",
        dough: "Classique",
        price: 14.5,
      },
    ],
  },
];

export default function Orders() {
  const { user } = useAuth();

  const [orders] = useState(sampleOrders);

  const favoriteOrder = orders[0];

  return (
    <main className={styles.ordersPage}>

      <div className={styles.ordersContainer}>

        {/* En-tête */}
        <header className={styles.ordersHeader}>

          <div>
            <span className={styles.eyebrow}>
              ESPACE CLIENT
            </span>

            <h1>MES COMMANDES</h1>

            <p>
              Historique, commandes favorites et accès
              à votre profil. Une commande favorite peut
              être recommandée en un clic.
            </p>
          </div>

          <button
            type="button"
            className={styles.favoriteButton}
            onClick={() => alert("Recommander la commande favorite")}
          >
            ↻ RE-ORDER MY FAVE
          </button>

        </header>

        {/* Contenu principal */}
        <div className={styles.ordersLayout}>

          {/* Historique */}
          <section className={styles.ordersList}>

            {orders.length === 0 ? (
              <div className={styles.emptyOrders}>
                <h2>Aucune commande pour le moment</h2>

                <p>
                  Découvrez notre menu et composez
                  votre première pizza.
                </p>
              </div>
            ) : (
              orders.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                />
              ))
            )}

          </section>

          {/* Profil */}
          <ProfileCard user={user} />

        </div>

      </div>
    </main>
  );
}
