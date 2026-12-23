# 🍕 Pizza Pete's

**Pizza Pete's** est une plateforme de commande de pizzas en ligne composée de trois applications :

- Une application web développée avec React.
- Une application mobile développée avec Flutter.
- Une API REST développée avec Spring Boot et connectée à PostgreSQL.

La plateforme permet aux clients de consulter le catalogue, personnaliser leurs pizzas, gérer leur panier, passer et suivre leurs commandes, et participer à un jeu Jackpot basé sur des tokens.

Un espace administrateur web permet de gérer le catalogue, les commandes et le système Jackpot.

---

## ✨ Fonctionnalités

### 👤 Espace client

- Inscription et authentification sécurisée par JWT.
- Consultation du catalogue et des détails des pizzas.
- Personnalisation des pizzas : taille, pâte et garnitures.
- Gestion du panier et des quantités.
- Validation des commandes.
- Consultation de l'historique des commandes.
- Suivi du statut des commandes.
- Ajout et retrait des commandes des favoris.
- Recommandation d'une ancienne commande.
- Consultation et modification du profil.
- Participation au Jackpot et consultation du solde de tokens.

### 🛠️ Espace administrateur

- Gestion des pizzas : création, modification et suppression.
- Gestion des tailles, pâtes et garnitures.
- Consultation des commandes.
- Modification du statut des commandes.
- Recherche des clients pour la gestion des tokens.
- Ajout manuel de tokens.
- Configuration de la probabilité de gain au Jackpot.
- Consultation du journal des mouvements de tokens.

### 🎰 Système Jackpot

- Machine à sous composée de trois rouleaux.
- Un token consommé par partie.
- Trois symboles Pizza alignés permettent de gagner une pizza offerte.
- Probabilité de gain configurable par l'administrateur.
- Enregistrement des parties et des mouvements de tokens.
- Attribution de tokens selon les commandes éligibles.

---

## 🧰 Technologies utilisées

| Composant | Technologies |
|---|---|
| Backend | Java 21, Spring Boot 3.4.5 |
| Sécurité | Spring Security, JWT, BCrypt |
| Persistance | Spring Data JPA, Hibernate |
| Base de données | PostgreSQL |
| Frontend web | React 19, Vite 8 |
| Application mobile | Flutter, Dart |
| Gestion d'état mobile | Provider |
| Communication API | HTTP / JSON |
| Gestion des dépendances | Maven, npm, Flutter Pub |
| Tests backend | JUnit, Mockito |
| Qualité frontend | Oxlint |

---

## 🏗️ Architecture du projet

```text
pizza-pete-s/
│
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/pizzapetes/backend/
│   │   │   │   ├── config/
│   │   │   │   ├── controllers/
│   │   │   │   ├── dto/
│   │   │   │   ├── entities/
│   │   │   │   ├── Repo/
│   │   │   │   ├── security/
│   │   │   │   └── services/
│   │   │   └── resources/
│   │   └── test/
│   ├── pom.xml
│   └── mvnw
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── data/
│   │   ├── pages/
│   │   └── services/
│   └── package.json
│
├── mobile/
│   ├── assets/
│   ├── lib/
│   │   ├── context/
│   │   ├── i18n/
│   │   ├── models/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── theme/
│   │   └── widgets/
│   ├── test/
│   └── pubspec.yaml
│
├── .gitignore
└── README.md
```

### Communication entre les applications

Les applications web et mobile communiquent avec le même backend à travers une API REST utilisant HTTP, JSON et l'authentification JWT.

```text
       React (Web)                 Flutter (Mobile)
             │                            │
             └──────────┬─────────────────┘
                        │
                    API REST
                        │
                 Spring Boot 3.4.5
                        │
                  Spring Data JPA
                        │
                    PostgreSQL
```

---

## ⚙️ Installation et configuration

### Prérequis

Installer les outils suivants :

- JDK 21.
- Node.js 20.19+ ou 22.12+.
- npm.
- PostgreSQL.
- Flutter SDK avec Dart 3.13.5 ou version compatible.
- Android Studio ou un appareil Android pour tester l'application mobile.
- Git.

### 1. Cloner le dépôt

```powershell
git clone https://github.com/saoudiamin/pizza-pete-s.git
cd pizza-pete-s
```

### 2. Préparer PostgreSQL

Créer une base de données :

```sql
CREATE DATABASE pizza_petes_db;
```

Configuration par défaut :

| Paramètre | Valeur |
|---|---|
| Base de données | `pizza_petes_db` |
| Utilisateur | `postgres` |
| Port PostgreSQL | `5432` |

Les tables sont gérées par Hibernate au démarrage de l'application.

Les données initiales (tailles, pâtes, garnitures et pizzas) sont ajoutées automatiquement par le mécanisme d'initialisation du backend.

### 3. Configurer et démarrer le backend

Ouvrir un terminal PowerShell :

```powershell
cd backend

$env:DB_PASSWORD = "VOTRE_MOT_DE_PASSE_POSTGRESQL"
$env:ADMIN_PASSWORD = "VOTRE_MOT_DE_PASSE_ADMIN"

$bytes = [byte[]](1..32 | ForEach-Object {
    Get-Random -Maximum 256
})
$env:JWT_SECRET = [Convert]::ToBase64String($bytes)

.\mvnw.cmd spring-boot:run
```

Le backend démarre sur :

`http://localhost:8080`

#### Variables d'environnement

| Variable | Obligatoire | Description |
|---|---|---|
| `DB_PASSWORD` | Oui | Mot de passe PostgreSQL |
| `JWT_SECRET` | Oui | Clé Base64 d'au moins 256 bits |
| `ADMIN_PASSWORD` | Pour créer l'admin | Mot de passe administrateur |
| `DB_URL` | Non | URL JDBC de la base |
| `DB_USERNAME` | Non | Utilisateur PostgreSQL |
| `ADMIN_EMAIL` | Non | E-mail administrateur |
| `CORS_ORIGIN` | Non | Origine autorisée par CORS |

Valeurs par défaut :

- `DB_URL` : `jdbc:postgresql://localhost:5432/pizza_petes_db`
- `DB_USERNAME` : `postgres`
- `ADMIN_EMAIL` : `admin@pizzapetes.tn`
- `CORS_ORIGIN` : `http://localhost:5173`

**Important :** les variables d'environnement doivent être définies dans chaque nouveau terminal avant de démarrer le backend.

### 4. Démarrer le frontend web

Ouvrir un deuxième terminal PowerShell :

```powershell
cd frontend
npm install
npm run dev
```

Application web :

`http://localhost:5173`

Autres commandes :

```powershell
npm run build
npm run preview
npm run lint
```

La configuration `VITE_API_URL` est partiellement utilisée dans le frontend. Certaines requêtes utilisent encore une URL locale codée directement dans le code.

### 5. Démarrer l'application mobile

Ouvrir un troisième terminal :

```powershell
cd mobile
flutter pub get
flutter run
```

Pour un émulateur Android, l'adresse du backend est :

`http://10.0.2.2:8080/api`

Pour personnaliser l'adresse de l'API :

```powershell
flutter run --dart-define=API_BASE=http://10.0.2.2:8080/api
```

Pour un téléphone Android connecté en USB, avec ADB :

```powershell
adb reverse tcp:8080 tcp:8080
flutter run --dart-define=API_BASE=http://localhost:8080/api
```

Pour lancer l'application Flutter dans Chrome (arrêter d'abord le frontend web, qui utilise le même port `5173`) :

```powershell
flutter run -d chrome --web-port=5173 --dart-define=API_BASE=http://localhost:8080/api
```

**Attention :** la configuration Android release nécessite encore des corrections concernant la permission Internet, le trafic HTTP et la signature de l'application. La procédure ci-dessus concerne principalement le développement.

### 6. Tout lancer en une seule fois (Windows)

Depuis la racine du dépôt, après avoir remplacé les deux mots de passe, cette commande ouvre trois terminaux : backend, frontend web et application mobile (téléphone Android branché en USB).

```powershell
$jwt = [Convert]::ToBase64String([byte[]](1..32 | ForEach-Object { Get-Random -Maximum 256 }))
Start-Process powershell -ArgumentList '-NoExit','-Command',"`$env:DB_PASSWORD='VOTRE_MOT_DE_PASSE_POSTGRESQL'; `$env:ADMIN_PASSWORD='VOTRE_MOT_DE_PASSE_ADMIN'; `$env:JWT_SECRET='$jwt'; cd backend; .\mvnw.cmd spring-boot:run"
Start-Process powershell -ArgumentList '-NoExit','-Command','cd frontend; npm install; npm run dev'
Start-Process powershell -ArgumentList '-NoExit','-Command','cd mobile; flutter pub get; adb reverse tcp:8080 tcp:8080; flutter run --dart-define=API_BASE=http://localhost:8080/api'
```

Le backend met quelques secondes à démarrer : si le mobile affiche une erreur réseau au début, relancez-le avec `R` une fois le backend prêt.

---

## 🔌 API REST

Le backend expose une API REST accessible à partir de :

`http://localhost:8080/api`

### Authentification

| Méthode | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Inscription |
| POST | `/api/auth/login` | Connexion |

### Utilisateurs et profils

| Méthode | Endpoint | Description |
|---|---|---|
| GET | `/api/users/{id}` | Consulter un profil |
| PUT | `/api/users/{id}` | Modifier un profil |

Ces routes nécessitent une authentification et un accès autorisé au profil concerné.

### Catalogue et personnalisation

| Méthode | Endpoint | Description |
|---|---|---|
| GET | `/api/pizzas` | Consulter les pizzas disponibles |
| GET | `/api/pizzas/{id}` | Consulter les détails d'une pizza |
| GET | `/api/toppings` | Consulter les garnitures |
| GET | `/api/sizes` | Consulter les tailles |
| GET | `/api/doughs` | Consulter les pâtes |
| POST | `/api/compositions/validate` | Valider une composition |

### Panier

| Méthode | Endpoint | Description |
|---|---|---|
| GET | `/api/cart/{userId}` | Consulter le panier |
| POST | `/api/cart/add` | Ajouter un article |
| PUT | `/api/cart/{userId}/items/{itemId}` | Modifier une quantité |
| DELETE | `/api/cart/{userId}/items/{itemId}` | Supprimer un article |
| POST | `/api/cart/{userId}/checkout` | Valider le panier et créer une commande |

### Commandes

| Méthode | Endpoint | Description |
|---|---|---|
| GET | `/api/orders` | Consulter l'historique |
| GET | `/api/orders/{code}/status` | Consulter le statut |
| GET | `/api/orders/{code}/items` | Consulter les articles |
| PATCH | `/api/orders/{code}/favorite` | Gérer les favoris |
| POST | `/api/orders/{code}/reorder` | Recommander une commande |
| PATCH | `/api/orders/{code}/cancel` | Annuler une commande |

L'annulation est disponible dans l'API, mais n'est pas encore proposée dans l'interface web ou mobile.

### Administration

| Méthode | Endpoint | Description |
|---|---|---|
| GET / POST | `/api/admin/pizzas` | Consulter / créer des pizzas |
| PUT / DELETE | `/api/admin/pizzas/{id}` | Modifier / supprimer une pizza |
| GET / POST / PUT / DELETE | `/api/admin/sizes` | Gérer les tailles |
| GET / POST / PUT / DELETE | `/api/admin/doughs` | Gérer les pâtes |
| GET / POST / PUT / DELETE | `/api/admin/toppings` | Gérer les garnitures |
| PATCH | `/api/admin/orders/{code}/status` | Modifier le statut d'une commande |

Les routes d'administration sont réservées au rôle `ADMIN`.

### Jackpot

| Méthode | Endpoint | Description |
|---|---|---|
| GET | `/api/jackpot/me` | Consulter le solde et l'historique |
| POST | `/api/jackpot/spin` | Jouer au Jackpot |
| GET / PUT | `/api/admin/jackpot/settings` | Consulter / modifier les paramètres |
| GET | `/api/admin/jackpot/users?query=` | Rechercher un client |
| POST | `/api/admin/jackpot/tokens` | Ajouter des tokens |
| GET | `/api/admin/jackpot/log` | Consulter le journal |

---

## 🔐 Sécurité

Le backend utilise plusieurs mécanismes de protection :

- Authentification JWT.
- Hachage des mots de passe avec BCrypt.
- Gestion des rôles `CLIENT` et `ADMIN`.
- Protection des routes administrateur.
- Contrôle de propriété des ressources personnelles.
- Configuration CORS.
- Gestion des secrets par variables d'environnement.
- Vérification des données reçues par l'API.

Les tokens JWT ont une durée de validité configurée à 24 heures.

---

## 🎟️ Règles du système de tokens

Les tokens permettent aux clients de participer au Jackpot.

- Une partie consomme un token.
- Les commandes payantes peuvent donner droit à des tokens selon leur montant.
- La règle d'attribution est basée sur une tranche de 20 DT, avec un minimum d'un token pour une commande payante.
- Les administrateurs peuvent ajouter entre 1 et 1000 tokens par opération.
- Les tokens gagnés grâce à une commande annulée peuvent être retirés.
- Le solde ne devient pas négatif.
- Chaque mouvement est enregistré dans le journal des tokens.

La probabilité de gain du Jackpot est configurable par l'administrateur et vaut 10 % par défaut.

---

## 🧪 Tests et qualité

### Backend

```powershell
cd backend
.\mvnw.cmd test
```

Le projet comprend des tests de services avec JUnit et Mockito.

Le test de chargement du contexte Spring nécessite également une configuration PostgreSQL et les variables d'environnement nécessaires.

### Frontend

```powershell
cd frontend
npm run lint
npm run build
```

### Application mobile

```powershell
cd mobile
flutter analyze
flutter test
```

---

## ⚠️ Limites connues

Les points suivants restent à améliorer :

- Aucun paiement en ligne n'est intégré.
- La déconnexion est locale : aucun mécanisme de révocation JWT côté serveur.
- L'application mobile ne possède pas d'espace administrateur.
- L'application mobile ne possède pas de page d'accueil équivalente au site web.
- Certaines traductions de la page d'accueil web restent à intégrer.
- L'annulation d'une commande n'est pas encore accessible depuis les interfaces client.
- La configuration de production Android doit être finalisée.
- Aucune configuration Docker, CI/CD ou déploiement n'est actuellement fournie dans le dépôt.

---

## 👥 Équipe du projet

Projet réalisé en équipe :

- Fares Gueddich
- Med Amin Saoudi
- Mariem Souibki
- Yosr Meftehi
- Nourane Sanaa

---

## 📌 Informations du projet

- **Nom :** Pizza Pete's
- **Type :** Plateforme de commande de pizzas
- **Architecture :** Client-serveur avec API REST
- **Applications :** Web et mobile
- **Backend :** Spring Boot
- **Frontend :** React
- **Mobile :** Flutter
- **Base de données :** PostgreSQL
- **Dépôt GitHub :** https://github.com/saoudiamin/pizza-pete-s
