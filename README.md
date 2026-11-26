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
│       ├── java/com/pizzapete/
│       │   ├── PizzaPeteApplication.java
│       │   ├── config/
│       │   │   └── DataSeeder.java
│       │   ├── controllers/
│       │   │   ├── AuthController.java
│       │   │   ├── FrontController.java
│       │   │   └── PizzaController.java
│       │   ├── dto/
│       │   │   ├── LoginRequest.java
│       │   │   ├── LoginResponse.java
│       │   │   └── PizzaDto.java
│       │   ├── entities/
│       │   │   ├── Commande.java
│       │   │   ├── Favori.java
│       │   │   ├── Garniture.java
│       │   │   ├── LigneCommande.java
│       │   │   ├── LigneCommandeGarniture.java
│       │   │   ├── MethodeCommande.java
│       │   │   ├── Pate.java
│       │   │   ├── Pizza.java
│       │   │   ├── PizzaGarniture.java
│       │   │   ├── PizzaGarnitureId.java
│       │   │   ├── Role.java
│       │   │   ├── StatutCommande.java
│       │   │   ├── Taille.java
│       │   │   └── Utilisateur.java
│       │   ├── repositories/
│       │   │   ├── GarnitureRepository.java
│       │   │   ├── PateRepository.java
│       │   │   ├── PizzaRepository.java
│       │   │   ├── TailleRepository.java
│       │   │   └── UtilisateurRepository.java
│       │   ├── security/
│       │   │   ├── JwtAuthFilter.java
│       │   │   └── SecurityConfig.java
│       │   └── services/
│       │       ├── CustomUserDetailsService.java
│       │       └── JwtService.java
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

### Rôle des packages backend

- `controllers` : endpoints REST d'authentification et de catalogue, ainsi que le contrôleur qui sert l'application React.
- `entities` : entités JPA et modèle de données du catalogue, des utilisateurs, des commandes et des favoris.
- `repositories` : interfaces Spring Data JPA pour l'accès aux données.
- `services` : création et validation des jetons JWT, ainsi que le chargement des utilisateurs pour Spring Security.
- `security` : configuration Spring Security et filtre d'authentification JWT.
- `dto` : objets de transfert pour les requêtes et réponses de connexion et les données de pizza.
- `config` : initialisation des données de départ et du compte administrateur (`DataSeeder`).

Le package principal `com.pizzapete` contient `PizzaPeteApplication`, point d'entrée Spring Boot. Il n'existe pas de package `exceptions` dans le projet.

## Prérequis

- Java 17 ou version ultérieure et Maven.
- Node.js et npm.
- PostgreSQL, avec une base `pizzapetes` et l'utilisateur `postgres` (configuration actuelle de `application.properties`).

## Installation et exécution

### Développement du frontend

Dans un terminal PowerShell, depuis `front` :

```powershell
npm install
npm run dev
```

Vite utilise `http://localhost:8080/api` comme URL API par défaut. Le backend autorise l'origine de développement `http://localhost:5173`.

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
| Origine CORS | `http://localhost:5173` | Origine autorisée pour Vite |

`spring.jpa.hibernate.ddl-auto` est configuré sur `update`.

## Accès et API présente

- Application : <http://localhost:8080>
- Catalogue : `GET /api/pizzas`
- Connexion : `POST /api/auth/login`
- Compte administrateur initial : `admin@pizzapetes.tn` (mot de passe défini par `ADMIN_PASSWORD`).
- Les images du catalogue sont dans `front/public/images`.
- Les tailles, pâtes, garnitures, pizzas et le compte administrateur sont initialisés par `DataSeeder` lorsque les données correspondantes sont absentes.
