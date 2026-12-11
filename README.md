# 🍕 Pizza Pete’s

Application web (et conception mobile) de commande de pizzas en ligne permettant aux clients de consulter le catalogue, personnaliser leurs pizzas, gérer leur panier, suivre leurs commandes et recommander leurs favoris en un clic.

---

## 🛠️ Stack Technique

* **Front-end :** React (Vite) — `http://localhost:5173`
* **Back-end :** Spring Boot (Java, Maven, Spring Data JPA, Lombok) — `http://localhost:8080`
* **Base de données :** PostgreSQL
* **Tests API :** Postman
* **Gestion de version :** Git / GitHub

---

## 👥 Équipe & Répartition initiale

### 1. Étude de l’existant, critique et solutions

| Membre(s) | Travail attribué | Livrable |
| :--- | :--- | :--- |
| **Mariem & Yosr** | Étude de l’existant interne et externe | Présentation des solutions étudiées, fonctionnalités principales et bonnes pratiques |
| **Fares & Amin** | Analyse critique de l’existant | Comparaison argumentée : points forts, limites et besoins non couverts |
| **Nourane** | Proposition des solutions & vérification | Solutions d’amélioration pour Pizza Pete’s et relecture de cohérence |

### 2. Besoins et modélisation (UML & Architecture)

| Ordre | Responsable | Travail à réaliser |
| :---: | :--- | :--- |
| 1 | **Nourane** | Identification des acteurs, besoins fonctionnels (BF) et non fonctionnels (BNF) |
| 2 | **Fares** | Élaboration du Product Backlog |
| 3 | **Amin** | Diagramme global de cas d’utilisation — Application Web |
| 4 | **Mariem** | Diagramme global de cas d’utilisation — Application Mobile |
| 5 | **Yosr** | Définition de l’architecture globale du système |

---

## 🚀 Organisation du Sprint 1

> **Objectif :** Authentification, gestion des comptes, du catalogue de pizzas et du panier/commandes.  
> **Volume :** 10 User Stories • 30 Story Points

### Répartition par membre

| Membre | User Stories | Sous-tâches | Charge estimée |
| :--- | :--- | :--- | :---: |
| **Gueddich Fares** | US01, US08 | ST-01.1 à ST-01.3 • ST-08.1 à ST-08.3 | 25 h |
| **Saoudi Med Amin** | US51, US57 | ST-51.1 à ST-51.3 • ST-57.1 à ST-57.3 | 25 h |
| **Meftehi Yosr** | US37, US45 | ST-37.1 à ST-37.3 • ST-45.1 à ST-45.3 | 24 h |
| **Souibki Mariem** | US26, US32 | ST-26.1 à ST-26.3 • ST-32.1 à ST-32.3 | 23 h |
| **Sanaa Nourane** | US15, US20 | ST-15.1 à ST-15.2 • ST-20.1 à ST-20.3 | 22 h |

### Détail des User Stories

* **Authentification & Comptes**
  * **US01** *(3 SP — Fares)* : Créer un compte client (interface, validation, structure BDD).
  * **US08** *(3 SP — Fares)* : Se connecter en tant que client ou administrateur (React + Spring Boot).
  * **US15** *(1 SP — Nourane)* : Se déconnecter et invalider la session / le token.
  * **US20** *(3 SP — Nourane)* : Consulter et modifier le profil client.
* **Catalogue & Personnalisation**
  * **US26** *(3 SP — Mariem)* : Consulter le menu dynamique des pizzas via API.
  * **US32** *(3 SP — Mariem)* : Consulter les détails d’une pizza (ingrédients, description, prix).
  * **US37** *(6 SP — Yosr)* : Personnaliser une pizza (taille, pâte, ajout/suppression d’ingrédients).
* **Panier & Commandes**
  * **US45** *(2 SP — Yosr)* : Ajouter une pizza au panier avec mise à jour dynamique du compteur.
  * **US51** *(3 SP — Amin)* : Modifier la quantité ou supprimer un article du panier.
  * **US57** *(3 SP — Amin)* : Consulter le récapitulatif du panier et calculer le montant total.

---

## 🔌 Endpoints API disponibles (Commandes, Favoris & Panier)

| Méthode | Endpoint | Description |
| :---: | :--- | :--- |
| `GET` | `/api/orders` | Récupérer l’historique de toutes les commandes |
| `GET` | `/api/orders/{orderCode}/status` | Consulter le statut d’une commande (insensible à la casse) |
| `GET` | `/api/orders/{orderCode}/items` | Récupérer les articles d’une commande *(PP-102)* |
| `POST` | `/api/orders/{orderCode}/reorder` | Ajouter les articles disponibles d’une commande au panier *(PP-103)* |
| `PATCH` | `/api/orders/{orderCode}/favorite` | Ajouter ou retirer une commande des favoris |
| `GET` | `/api/orders/cart` | Consulter le contenu actuel du panier |

---

## ⚙️ Installation et lancement en local

### Prérequis
* **Java 17+** & **Maven**
* **Node.js 18+** & **npm**
* **PostgreSQL**

### 1. Cloner le projet
```bash
git clone <url-du-depot>
cd pizza-pete-s
```

### 2. Lancer le Back-end (Spring Boot)
Aucun secret n'est écrit dans le code : ils se donnent par variables d'environnement.

| Variable | Rôle |
| :--- | :--- |
| `DB_PASSWORD` | Mot de passe PostgreSQL (obligatoire) |
| `JWT_SECRET` | Clé Base64 d'au moins 256 bits pour signer les jetons (obligatoire) |
| `ADMIN_PASSWORD` | Mot de passe du compte admin `admin@pizzapetes.tn`, créé au premier démarrage |
| `DB_URL`, `DB_USERNAME`, `ADMIN_EMAIL`, `CORS_ORIGIN` | Facultatives (valeurs par défaut dans `application.properties`) |

```powershell
cd backend
$env:DB_PASSWORD="<mot de passe PostgreSQL>"
$env:ADMIN_PASSWORD="<mot de passe admin>"
$env:JWT_SECRET=[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
mvn spring-boot:run
```
Le serveur démarre sur **`http://localhost:8080`**. Au premier démarrage, le compte admin, les tailles, les pâtes, les garnitures et sept pizzas sont créés si la base est vide.

### 3. Lancer le Front-end (React)
Dans un nouveau terminal :
```bash
cd frontend
npm install
npm run dev
```
L’application est accessible sur **`http://localhost:5173`**.

---

## 📁 Structure du dépôt

```text
pizza-pete-s/
├── backend/          # API REST Spring Boot (entities, repositories, services, controllers)
├── frontend/         # Interface utilisateur React (Vite)
└── README.md         # Documentation du projet
```

---

## 🛠️ Administration et Jackpot

### Catalogue (rôle `ADMIN`)
| Méthode | Endpoint | Description |
| :--- | :--- | :--- |
| GET / POST | `/api/admin/pizzas` | Lister (même indisponibles) / créer une pizza |
| PUT / DELETE | `/api/admin/pizzas/{id}` | Modifier / supprimer une pizza |
| GET / POST | `/api/admin/sizes`, `/doughs`, `/toppings` | Lister / créer une taille, une pâte, une garniture |
| PUT / DELETE | `/api/admin/sizes/{id}`, `/doughs/{id}`, `/toppings/{id}` | Modifier / supprimer |
| GET | `/api/sizes`, `/api/doughs` | Options publiques de personnalisation |

### Jackpot
Machine à sous à 3 rouleaux : un tour coûte 1 token, trois pizzas alignées donnent une pizza offerte (tirée au hasard) ajoutée au panier à 0 DT. Le résultat est décidé côté serveur.

* Tokens : 2 DT le token à la caisse (ajouté par l'admin), et à l'achat 1 token par tranche de 20 DT payés (minimum 1 token pour une commande payante, 0 pour un total nul).
* Client : `GET /api/jackpot/me` (solde et historique), `POST /api/jackpot/spin` (jouer).
* Admin : `GET`/`PUT /api/admin/jackpot/settings` (probabilité de gain en %), `GET /api/admin/jackpot/users?query=` (recherche par email ou téléphone), `POST /api/admin/jackpot/tokens` (ajouter des tokens), `GET /api/admin/jackpot/log` (journal des 50 derniers mouvements : qui, combien, pourquoi, solde).
* Chaque mouvement de tokens (ajout à la caisse, gain à l'achat, tour de jeu, retrait après annulation) est enregistré dans le journal `jackpot_token_logs`.

### Statut des commandes
| Méthode | Endpoint | Accès | Description |
| :--- | :--- | :--- | :--- |
| PATCH | `/api/orders/{code}/cancel` | propriétaire ou ADMIN | Annule une commande (client : seulement si `PENDING`). Les tokens gagnés grâce à la commande sont retirés. |
| PATCH | `/api/admin/orders/{code}/status` | ADMIN | Change le statut d'une commande, corps `{ "status": "PREPARING" }`. |

Les commandes (`/api/orders/**`) et le profil (`/api/users/{id}`) ne sont accessibles qu'à leur propriétaire ou à un administrateur.

### Suppression des pizzas
`DELETE /api/admin/pizzas/{id}` est une suppression douce : la pizza disparaît du menu et de l'admin, la ligne reste en base (colonne `deleted`) pour conserver l'historique.

### Tests
```powershell
cd backend
mvn test
```

> Le panier est personnel : `/api/cart/**` exige une connexion et un client ne peut agir que sur son propre panier.
