# ­ƒìò Pizza PeteÔÇÖs

Application web (et conception mobile) de commande de pizzas en ligne permettant aux clients de consulter le catalogue, personnaliser leurs pizzas, g├®rer leur panier, suivre leurs commandes et recommander leurs favoris en un clic.

---

## ­ƒøá´©Å Stack Technique

* **Front-end :** React (Vite) ÔÇö `http://localhost:5173`
* **Back-end :** Spring Boot (Java, Maven, Spring Data JPA, Lombok) ÔÇö `http://localhost:8080`
* **Base de donn├®es :** PostgreSQL
* **Tests API :** Postman
* **Gestion de version :** Git / GitHub

---

## ­ƒæÑ ├ëquipe & R├®partition initiale

### 1. ├ëtude de lÔÇÖexistant, critique et solutions

| Membre(s) | Travail attribu├® | Livrable |
| :--- | :--- | :--- |
| **Mariem & Yosr** | ├ëtude de lÔÇÖexistant interne et externe | Pr├®sentation des solutions ├®tudi├®es, fonctionnalit├®s principales et bonnes pratiques |
| **Fares & Amin** | Analyse critique de lÔÇÖexistant | Comparaison argument├®e : points forts, limites et besoins non couverts |
| **Nourane** | Proposition des solutions & v├®rification | Solutions dÔÇÖam├®lioration pour Pizza PeteÔÇÖs et relecture de coh├®rence |

### 2. Besoins et mod├®lisation (UML & Architecture)

| Ordre | Responsable | Travail ├á r├®aliser |
| :---: | :--- | :--- |
| 1 | **Nourane** | Identification des acteurs, besoins fonctionnels (BF) et non fonctionnels (BNF) |
| 2 | **Fares** | ├ëlaboration du Product Backlog |
| 3 | **Amin** | Diagramme global de cas dÔÇÖutilisation ÔÇö Application Web |
| 4 | **Mariem** | Diagramme global de cas dÔÇÖutilisation ÔÇö Application Mobile |
| 5 | **Yosr** | D├®finition de lÔÇÖarchitecture globale du syst├¿me |

---

## ­ƒÜÇ Organisation du Sprint 1

> **Objectif :** Authentification, gestion des comptes, du catalogue de pizzas et du panier/commandes.  
> **Volume :** 10 User Stories ÔÇó 30 Story Points

### R├®partition par membre

| Membre | User Stories | Sous-t├óches | Charge estim├®e |
| :--- | :--- | :--- | :---: |
| **Gueddich Fares** | US01, US08 | ST-01.1 ├á ST-01.3 ÔÇó ST-08.1 ├á ST-08.3 | 25 h |
| **Saoudi Med Amin** | US51, US57 | ST-51.1 ├á ST-51.3 ÔÇó ST-57.1 ├á ST-57.3 | 25 h |
| **Meftehi Yosr** | US37, US45 | ST-37.1 ├á ST-37.3 ÔÇó ST-45.1 ├á ST-45.3 | 24 h |
| **Souibki Mariem** | US26, US32 | ST-26.1 ├á ST-26.3 ÔÇó ST-32.1 ├á ST-32.3 | 23 h |
| **Sanaa Nourane** | US15, US20 | ST-15.1 ├á ST-15.2 ÔÇó ST-20.1 ├á ST-20.3 | 22 h |

### D├®tail des User Stories

* **Authentification & Comptes**
  * **US01** *(3 SP ÔÇö Fares)* : Cr├®er un compte client (interface, validation, structure BDD).
  * **US08** *(3 SP ÔÇö Fares)* : Se connecter en tant que client ou administrateur (React + Spring Boot).
  * **US15** *(1 SP ÔÇö Nourane)* : Se d├®connecter et invalider la session / le token.
  * **US20** *(3 SP ÔÇö Nourane)* : Consulter et modifier le profil client.
* **Catalogue & Personnalisation**
  * **US26** *(3 SP ÔÇö Mariem)* : Consulter le menu dynamique des pizzas via API.
  * **US32** *(3 SP ÔÇö Mariem)* : Consulter les d├®tails dÔÇÖune pizza (ingr├®dients, description, prix).
  * **US37** *(6 SP ÔÇö Yosr)* : Personnaliser une pizza (taille, p├óte, ajout/suppression dÔÇÖingr├®dients).
* **Panier & Commandes**
  * **US45** *(2 SP ÔÇö Yosr)* : Ajouter une pizza au panier avec mise ├á jour dynamique du compteur.
  * **US51** *(3 SP ÔÇö Amin)* : Modifier la quantit├® ou supprimer un article du panier.
  * **US57** *(3 SP ÔÇö Amin)* : Consulter le r├®capitulatif du panier et calculer le montant total.

---

## ­ƒöî Endpoints API disponibles (Commandes, Favoris & Panier)

| M├®thode | Endpoint | Description |
| :---: | :--- | :--- |
| `GET` | `/api/orders` | R├®cup├®rer lÔÇÖhistorique de toutes les commandes |
| `GET` | `/api/orders/{orderCode}/status` | Consulter le statut dÔÇÖune commande (insensible ├á la casse) |
| `GET` | `/api/orders/{orderCode}/items` | R├®cup├®rer les articles dÔÇÖune commande *(PP-102)* |
| `POST` | `/api/orders/{orderCode}/reorder` | Ajouter les articles disponibles dÔÇÖune commande au panier *(PP-103)* |
| `PATCH` | `/api/orders/{orderCode}/favorite` | Ajouter ou retirer une commande des favoris |
| `GET` | `/api/orders/cart` | Consulter le contenu actuel du panier |

---

## ÔÜÖ´©Å Installation et lancement en local

### Pr├®requis
* **Java 17+** & **Maven**
* **Node.js 18+** & **npm**
* **PostgreSQL**

### 1. Cloner le projet
```bash
git clone <url-du-depot>
cd pizza-pete-s
```

### 2. Lancer le Back-end (Spring Boot)
Aucun secret n'est ├®crit dans le code : ils se donnent par variables d'environnement.

| Variable | R├┤le |
| :--- | :--- |
| `DB_PASSWORD` | Mot de passe PostgreSQL (obligatoire) |
| `JWT_SECRET` | Cl├® Base64 d'au moins 256 bits pour signer les jetons (obligatoire) |
| `ADMIN_PASSWORD` | Mot de passe du compte admin `admin@pizzapetes.tn`, cr├®├® au premier d├®marrage |
| `DB_URL`, `DB_USERNAME`, `ADMIN_EMAIL`, `CORS_ORIGIN` | Facultatives (valeurs par d├®faut dans `application.properties`) |

```powershell
cd backend
$env:DB_PASSWORD="<mot de passe PostgreSQL>"
$env:ADMIN_PASSWORD="<mot de passe admin>"
$env:JWT_SECRET=[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
mvn spring-boot:run
```
Le serveur d├®marre sur **`http://localhost:8080`**. Au premier d├®marrage, le compte admin, les tailles, les p├ótes, les garnitures et sept pizzas sont cr├®├®s si la base est vide.

### 3. Lancer le Front-end (React)
Dans un nouveau terminal :
```bash
cd frontend
npm install
npm run dev
```
LÔÇÖapplication est accessible sur **`http://localhost:5173`**.

---

## ­ƒôü Structure du d├®p├┤t

```text
pizza-pete-s/
Ôö£ÔöÇÔöÇ backend/          # API REST Spring Boot (entities, repositories, services, controllers)
Ôö£ÔöÇÔöÇ frontend/         # Interface utilisateur React (Vite)
ÔööÔöÇÔöÇ README.md         # Documentation du projet
```

---

## ­ƒøá´©Å Administration et Jackpot

### Catalogue (r├┤le `ADMIN`)
| M├®thode | Endpoint | Description |
| :--- | :--- | :--- |
| GET / POST | `/api/admin/pizzas` | Lister (m├¬me indisponibles) / cr├®er une pizza |
| PUT / DELETE | `/api/admin/pizzas/{id}` | Modifier / supprimer une pizza |
| GET / POST | `/api/admin/sizes`, `/doughs`, `/toppings` | Lister / cr├®er une taille, une p├óte, une garniture |
| PUT / DELETE | `/api/admin/sizes/{id}`, `/doughs/{id}`, `/toppings/{id}` | Modifier / supprimer |
| GET | `/api/sizes`, `/api/doughs` | Options publiques de personnalisation |

### Jackpot
Machine ├á sous ├á 3 rouleaux : un tour co├╗te 1 token, trois pizzas align├®es donnent une pizza offerte (tir├®e au hasard) ajout├®e au panier ├á 0 DT. Le r├®sultat est d├®cid├® c├┤t├® serveur.

* Tokens : 2 DT le token ├á la caisse (ajout├® par l'admin), et ├á l'achat 1 token par tranche de 20 DT pay├®s (minimum 1 token pour une commande payante, 0 pour un total nul).
* Client : `GET /api/jackpot/me` (solde et historique), `POST /api/jackpot/spin` (jouer).
* Admin : `GET`/`PUT /api/admin/jackpot/settings` (probabilit├® de gain en %), `GET /api/admin/jackpot/users?query=` (recherche par email ou t├®l├®phone), `POST /api/admin/jackpot/tokens` (ajouter des tokens), `GET /api/admin/jackpot/log` (journal des 50 derniers mouvements : qui, combien, pourquoi, solde).
* Chaque mouvement de tokens (ajout ├á la caisse, gain ├á l'achat, tour de jeu, retrait apr├¿s annulation) est enregistr├® dans le journal `jackpot_token_logs`.

### Statut des commandes
| M├®thode | Endpoint | Acc├¿s | Description |
| :--- | :--- | :--- | :--- |
| PATCH | `/api/orders/{code}/cancel` | propri├®taire ou ADMIN | Annule une commande (client : seulement si `PENDING`). Les tokens gagn├®s gr├óce ├á la commande sont retir├®s. |
| PATCH | `/api/admin/orders/{code}/status` | ADMIN | Change le statut d'une commande, corps `{ "status": "PREPARING" }`. |

Les commandes (`/api/orders/**`) et le profil (`/api/users/{id}`) ne sont accessibles qu'├á leur propri├®taire ou ├á un administrateur.

### Suppression des pizzas
`DELETE /api/admin/pizzas/{id}` est une suppression douce : la pizza dispara├«t du menu et de l'admin, la ligne reste en base (colonne `deleted`) pour conserver l'historique.

### Tests
```powershell
cd backend
mvn test
```

> Le panier est personnel : `/api/cart/**` exige une connexion et un client ne peut agir que sur son propre panier.
