# Pizza Pete's

Application web de commande de pizzas composée d'une interface React, d'une API REST Spring Boot et d'une base de données PostgreSQL. Le frontend permet actuellement de consulter le menu, de se connecter et de créer un compte.

## Fonctionnalités et avancement

### Présentes dans le code

- Affichage des pizzas disponibles, chargées depuis l'API et la base PostgreSQL.
- Connexion client ou administrateur avec émission d'un jeton JWT.
- Endpoint backend d'inscription client avec validation des champs, vérification de l'e-mail et du téléphone, et mot de passe encodé avec BCrypt.
- Pages frontend d'accueil, de connexion et d'inscription.
- Création au démarrage du compte administrateur initial et des données de catalogue manquantes (tailles, pâtes, garnitures et pizzas).
- Le backend peut servir les fichiers frontend présents dans `back/src/main/resources/static`.

### À terminer ou à valider

- Le formulaire React d'inscription et l'endpoint backend sont présents, mais le parcours complet d'inscription, notamment la création de session côté frontend après la réponse, reste à valider et finaliser.
- Les entités JPA de commande, panier et favoris sont présentes, mais aucun endpoint REST correspondant n'est actuellement déclaré.
- La personnalisation par taille, pâte et garnitures est représentée en partie dans les données, mais aucun parcours utilisateur/API de personnalisation n'est implémenté.
- La gestion de profil et l'administration du catalogue ne disposent pas encore de routes dédiées dans les contrôleurs présents.

## Technologies

| Partie | Technologies vérifiées dans le dépôt |
| --- | --- |
| Frontend | React 18.3, React Router 6.28, Vite 5.4, JavaScript |
| Backend | Java 17 (version configurée dans Maven), Spring Boot 3.5.16, Spring Web, Spring Security, Spring Data JPA, Jakarta Validation, Maven |
| Données | PostgreSQL, Hibernate/JPA |
| Authentification | Spring Security, JWT avec JJWT 0.13, BCrypt |
| Communication | API REST JSON, HTTP, CORS pour le serveur Vite local |

> Le `pom.xml` configure Java 17. Un JDK plus récent peut exécuter le projet, mais la version source ciblée par Maven est 17.

## Architecture

```text
.
├── back/
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/pizzapete/
│       │   ├── PizzaPeteApplication.java
│       │   ├── config/DataSeeder.java
│       │   ├── controllers/
│       │   │   ├── AuthController.java
│       │   │   ├── FrontController.java
│       │   │   └── PizzaController.java
│       │   ├── dto/                 # LoginRequest, LoginResponse, RegisterRequest, PizzaDto
│       │   ├── entities/            # Utilisateur, Pizza, Taille, Pate, Commande, Favori, etc.
│       │   ├── repositories/        # Repositories JPA du catalogue et des utilisateurs
│       │   ├── security/            # SecurityConfig et JwtAuthFilter
│       │   ├── services/            # JwtService et CustomUserDetailsService
│       │   └── resources/
│       │       ├── application.properties
│       │       └── static/          # Frontend compilé actuellement suivi dans le dépôt
├── front/
│   ├── public/images/               # Images des pizzas conservées dans Git
│   ├── public/videos/
│   ├── src/
│   │   ├── components/              # Header et BackgroundVideo
│   │   ├── context/AuthContext.jsx
│   │   ├── pages/                   # Home, Login et Register
│   │   └── services/                # Client API, auth et catalogue
│   ├── package.json
│   └── vite.config.js
└── README.md
```

`FrontController` sert l'interface depuis `static` quand elle est compilée dans le backend. En développement, Vite sert le frontend séparément sur le port 5173.

## Prérequis

- JDK 17 ou plus récent.
- Maven installé et disponible dans le `PATH` (le dépôt ne contient pas de Maven Wrapper).
- Node.js 18 ou plus récent et npm.
- PostgreSQL démarré localement.

## Installation et lancement sous Windows PowerShell

### 1. Préparer PostgreSQL

Le backend attend une base `pizzapetes` et l'utilisateur `postgres` sur `localhost:5432`. Si la base n'existe pas encore, crée-la depuis PowerShell :

```powershell
psql -U postgres -c "CREATE DATABASE pizzapetes;"
```

La configuration est dans `back/src/main/resources/application.properties`. Elle lit le mot de passe PostgreSQL depuis `DB_PASSWORD`. Les tables sont mises à jour par Hibernate (`spring.jpa.hibernate.ddl-auto=update`).

### 2. Lancer le backend

Dans un premier terminal PowerShell, depuis la racine du dépôt :

```powershell
cd .\back
$env:DB_PASSWORD = "votre_mot_de_passe_postgres"
$env:ADMIN_PASSWORD = "votre_mot_de_passe_admin"
$jwtBytes = New-Object byte[] 32
[Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($jwtBytes)
$env:JWT_SECRET = [Convert]::ToBase64String($jwtBytes)
mvn spring-boot:run
```

Le backend démarre sur <http://localhost:8080>. `JWT_SECRET` doit être une clé Base64 d'au moins 256 bits. Le compte administrateur créé par défaut utilise l'adresse `admin@pizzapetes.tn`; son mot de passe vient de `ADMIN_PASSWORD`.

### 3. Lancer le frontend

Dans un second terminal PowerShell, depuis la racine du dépôt :

```powershell
cd .\front
npm install
npm run dev
```

Vite affiche l'adresse du frontend, normalement <http://localhost:5173>. L'URL API par défaut est `http://localhost:8080/api`; elle peut être remplacée par `VITE_API_URL` dans l'environnement Vite. Le backend autorise l'origine locale `http://localhost:5173`.

## Variables d'environnement

| Variable | Usage |
| --- | --- |
| `DB_PASSWORD` | Mot de passe du rôle PostgreSQL `postgres` |
| `JWT_SECRET` | Clé de signature JWT encodée en Base64 (256 bits minimum) |
| `ADMIN_PASSWORD` | Mot de passe du compte administrateur initial |
| `VITE_API_URL` | URL de l'API pour le frontend; valeur par défaut `http://localhost:8080/api` |

Ne placez pas de vrais secrets dans Git. `front/.env.example` ne contient qu'une URL de développement et peut servir de modèle.

## API REST présente

Toutes les routes utilisent des corps/réponses JSON.

| Méthode | Route | Accès | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/login` | Public | Authentifie un utilisateur; corps `{ "email", "password" }`; renvoie un JWT et les informations utilisateur. |
| `POST` | `/api/auth/register` | Public | Crée un compte client; corps `{ "prenom", "nom", "email", "telephone", "password" }`; renvoie `201` et un JWT. E-mail ou téléphone déjà utilisé : `409`. |
| `GET` | `/api/pizzas` | Public | Renvoie les pizzas marquées comme disponibles dans le catalogue. |

Ce sont les seules routes API exposées par les contrôleurs présents. Les classes d'entités de commandes et de favoris ne signifient pas que des routes de commande, panier ou favoris sont déjà disponibles.

## Sécurité

- `/api/auth/**` est accessible sans authentification pour la connexion et l'inscription.
- `GET /api/pizzas/**` est public.
- `/api/admin/**` exige le rôle `ADMIN` (aucun contrôleur admin n'est actuellement présent).
- Les autres routes `/api/**` exigent un JWT Bearer valide.
- Les mots de passe sont encodés avec BCrypt. Les JWT sont signés avec une clé HMAC et expirent après 24 heures.
- La configuration est sans session HTTP; la protection CSRF est désactivée pour l'API stateless.
- CORS autorise l'origine définie par `app.cors.origin`, actuellement `http://localhost:5173`.

## Auteur et équipe

Projet Pizza Pete's réalisé dans le cadre de l'ISG Bizerte. La répartition d'équipe documentée dans le dépôt mentionne Gueddich Fares, Saoudi Med Amin, Meftehi Yosr, Souibki Mariem et Sanaa Nourane.
