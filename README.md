# Pizza Pete's

Application de commande de pizzas construite avec un frontend React, une API Spring Boot et une base de données PostgreSQL.

## Fonctionnalités présentes

- Affichage des pizzas disponibles depuis l'API.
- Connexion client ou administrateur avec authentification JWT.
- Pages React d'accueil, de connexion et d'inscription.
- Initialisation du compte administrateur et du catalogue au démarrage lorsque les données correspondantes ne sont pas déjà présentes.

> La page `/register` existe dans le frontend, mais l'endpoint backend `/api/auth/register` reste à implémenter.

## Technologies

- **Backend :** Java 17, Spring Boot 3.5.16, Spring Web, Spring Security, Spring Data JPA, Jakarta Validation, Maven.
- **Authentification :** JJWT 0.13.0.
- **Base de données :** PostgreSQL.
- **Frontend :** React 18, React DOM, React Router 6, Vite 5.

## Architecture du projet

```text
.
├── back/
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/pizzapete/               # Classes au package racine
│       │   ├── AuthController.java
│       │   ├── Commande.java
│       │   ├── CustomUserDetailsService.java
│       │   ├── DataSeeder.java
│       │   ├── Favori.java
│       │   ├── FrontController.java
│       │   ├── Garniture.java
│       │   ├── GarnitureRepository.java
│       │   ├── JwtAuthFilter.java
│       │   ├── JwtService.java
│       │   ├── LigneCommande.java
│       │   ├── LigneCommandeGarniture.java
│       │   ├── LoginRequest.java
│       │   ├── LoginResponse.java
│       │   ├── MethodeCommande.java
│       │   ├── Pate.java
│       │   ├── PateRepository.java
│       │   ├── Pizza.java
│       │   ├── PizzaController.java
│       │   ├── PizzaDto.java
│       │   ├── PizzaGarniture.java
│       │   ├── PizzaGarnitureId.java
│       │   ├── PizzaPeteApplication.java
│       │   ├── PizzaRepository.java
│       │   ├── Role.java
│       │   ├── SecurityConfig.java
│       │   ├── StatutCommande.java
│       │   ├── Taille.java
│       │   ├── TailleRepository.java
│       │   ├── Utilisateur.java
│       │   └── UtilisateurRepository.java
│       └── resources/
│           ├── application.properties
│           └── static/
│               ├── index.html
│               ├── assets/
│               │   ├── index-B_v5Uctw.js
│               │   └── index-nC_8pv_4.css
│               ├── images/
│               │   ├── margherita.jpg
│               │   ├── orientale.jpg
│               │   ├── pepperoni.jpg
│               │   ├── quatre-fromages.jpg
│               │   ├── reine.jpg
│               │   ├── thon.jpg
│               │   └── vegetarienne.jpg
│               └── videos/
│                   ├── LISEZMOI.txt
│                   └── pizza.mp4
├── front/
│   ├── .env.example
│   ├── .gitignore
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   ├── public/
│   │   ├── images/
│   │   │   ├── margherita.jpg
│   │   │   ├── orientale.jpg
│   │   │   ├── pepperoni.jpg
│   │   │   ├── quatre-fromages.jpg
│   │   │   ├── reine.jpg
│   │   │   ├── thon.jpg
│   │   │   └── vegetarienne.jpg
│   │   └── videos/
│   │       ├── LISEZMOI.txt
│   │       └── pizza.mp4
│   └── src/
│       ├── App.jsx
│       ├── App.css
│       ├── main.jsx
│       ├── components/
│       │   ├── BackgroundVideo.jsx
│       │   ├── BackgroundVideo.css
│       │   ├── Header.jsx
│       │   └── Header.css
│       ├── context/
│       │   └── AuthContext.jsx
│       ├── pages/
│       │   ├── Home.jsx
│       │   ├── Home.css
│       │   ├── Login.jsx
│       │   ├── Login.css
│       │   ├── Register.jsx
│       │   └── Register.css
│       └── services/
│           ├── api.jsx
│           ├── authService.jsx
│           └── pizzaService.jsx
└── README.md
```

Les 31 classes Java de cette branche sont toutes déclarées dans le package racine `com.pizzapete`. Les responsabilités ci-dessous décrivent leur rôle ; elles ne correspondent pas à des sous-packages actuellement présents.

| Rôle | Classes |
| --- | --- |
| Contrôleurs (`controllers`) | `AuthController`, `PizzaController`, `FrontController` (sert l'application React) |
| Entités JPA (`entities`) | `Commande`, `Favori`, `Garniture`, `LigneCommande`, `LigneCommandeGarniture`, `MethodeCommande`, `Pate`, `Pizza`, `PizzaGarniture`, `PizzaGarnitureId`, `Role`, `StatutCommande`, `Taille`, `Utilisateur` |
| Accès aux données (`repositories`) | `GarnitureRepository`, `PateRepository`, `PizzaRepository`, `TailleRepository`, `UtilisateurRepository` |
| Services (`services`) | `CustomUserDetailsService`, `JwtService` |
| Sécurité (`security`) | `JwtAuthFilter`, `SecurityConfig` |
| Objets de transfert (`dto`) | `LoginRequest`, `LoginResponse`, `PizzaDto` |
| Initialisation (`config`) | `DataSeeder` |

Le point d'entrée Spring Boot est `PizzaPeteApplication`. Il n'y a pas de package `exceptions` dans cette branche.

## Prérequis

- Java 17 ou version ultérieure et Maven.
- Node.js et npm.
- PostgreSQL, avec une base `pizzapetes` et l'utilisateur `postgres` (valeurs configurées dans `application.properties`).

## Installation et exécution

### Développement du frontend

Dans PowerShell, depuis `front` :

```powershell
npm install
npm run dev
```

Vite est disponible sur `http://localhost:5173` et utilise `http://localhost:8080/api` comme URL API par défaut.

### Construire le frontend et le servir avec Spring Boot

Depuis `front`, dans PowerShell :

```powershell
"VITE_API_URL=/api" | Out-File -Encoding ascii .env.production
npm install
npm run build
Remove-Item ..\back\src\main\resources\static\* -Recurse -Force
Copy-Item dist\* ..\back\src\main\resources\static\ -Recurse
Remove-Item .env.production, dist -Recurse -Force
```

### Lancer le backend

Dans un autre terminal PowerShell, depuis `back` :

```powershell
$env:DB_PASSWORD="<mot de passe PostgreSQL>"
$env:ADMIN_PASSWORD="<mot de passe du compte admin>"
$env:JWT_SECRET=[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
mvn spring-boot:run
```

L'application est disponible sur `http://localhost:8080`. La base configurée est `jdbc:postgresql://localhost:5432/pizzapetes`. Le secret JWT doit être une valeur Base64 d'au moins 256 bits.

## Configuration

| Paramètre | Valeur ou variable | Rôle |
| --- | --- | --- |
| URL PostgreSQL | `jdbc:postgresql://localhost:5432/pizzapetes` | Connexion à la base |
| Utilisateur PostgreSQL | `postgres` | Utilisateur de la base |
| Mot de passe PostgreSQL | `DB_PASSWORD` | Mot de passe injecté par l'environnement |
| Secret JWT | `JWT_SECRET` | Clé Base64 de signature des jetons |
| Durée du JWT | `86400000` ms | Durée configurée (24 heures) |
| Mot de passe administrateur | `ADMIN_PASSWORD` | Mot de passe du compte initial |
| Origine CORS | `http://localhost:5173` | Origine autorisée pour le serveur Vite |

`spring.jpa.hibernate.ddl-auto` est configuré sur `update`.

## Accès et API présente

- Application : <http://localhost:8080>
- Catalogue : `GET /api/pizzas`
- Connexion : `POST /api/auth/login`
- Compte administrateur initial : `admin@pizzapetes.tn` (mot de passe défini par `ADMIN_PASSWORD`).
- Les images du catalogue sont dans `front/public/images`.
- Les tailles, pâtes, garnitures, pizzas et le compte administrateur sont initialisés par `DataSeeder` lorsque les données correspondantes sont absentes.
