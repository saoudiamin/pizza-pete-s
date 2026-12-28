# 🍕 Pizza Pete's

**Application de commande et de gestion de pizzas — Projet 2026–2027**

Pizza Pete's est une application permettant aux clients de consulter un catalogue de pizzas, de personnaliser leurs commandes et de suivre leur historique. Le projet propose une interface Web et une application mobile qui communiquent avec un backend centralisé.

---

## 📌 1. Présentation du projet

Pizza Pete's est composée de trois parties principales :

- **Frontend Web :** interface développée avec React.
- **Application mobile :** application Android développée avec Flutter.
- **Backend :** API REST développée avec Java et Spring Boot, connectée à une base de données PostgreSQL.

Les deux interfaces utilisent le même backend afin de centraliser les traitements et les données.

### Objectifs

- Simplifier la consultation du catalogue.
- Permettre la personnalisation des pizzas.
- Faciliter la gestion du panier et des commandes.
- Permettre aux clients de consulter leurs commandes.
- Proposer une expérience cohérente sur le Web et le mobile.
- Sécuriser l'accès aux fonctionnalités selon le rôle de l'utilisateur.

---

## ✨ 2. Fonctionnalités principales

### Espace client

- Création de compte et authentification.
- Consultation du catalogue de pizzas.
- Personnalisation des pizzas.
- Sélection de la pâte, de la taille et des ingrédients.
- Gestion du panier.
- Validation des commandes.
- Consultation de l'historique des commandes.
- Consultation des informations relatives aux commandes.
- Gestion des favoris.

### Espace administrateur

- Accès aux fonctionnalités réservées aux administrateurs.
- Gestion des informations du catalogue.
- Consultation et gestion des commandes selon les autorisations disponibles.

### Fonctionnalités techniques

- Communication entre les interfaces et le backend via une API REST.
- Échange de données au format JSON.
- Authentification basée sur JWT.
- Gestion des rôles et des autorisations.
- Persistance des données dans PostgreSQL.

---

## 🏗️ 3. Architecture du projet

Le projet suit une architecture client-serveur organisée en plusieurs couches.

```text
                    PIZZA PETE'S
                         |
             +-----------+-----------+
             |                       |
        FRONTEND WEB            MOBILE APP
          React                   Flutter
             |                       |
             +-----------+-----------+
                         |
                      API REST
                         |
                    SPRING BOOT
                         |
              +----------+----------+
              |                     |
         Controllers             Services
              |                     |
              +----------+----------+
                         |
                  Spring Data JPA
                         |
                    PostgreSQL
```

### Organisation des dossiers

```text
pizza-pete-s/
│
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   │   └── ...
│   │   │   └── resources/
│   │   └── test/
│   ├── pom.xml
│   └── mvnw.cmd
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── index.html
│
├── mobile/
│   ├── lib/
│   ├── android/
│   ├── test/
│   └── pubspec.yaml
│
├── README.md
└── .gitignore
```

---

## 🛠️ 4. Technologies utilisées

| Partie | Technologies |
| --- | --- |
| Frontend Web | React 19, JavaScript |
| Outil frontend | Vite |
| Application mobile | Flutter, Dart |
| Backend | Java 21, Spring Boot 3.4.5 |
| API | REST, JSON |
| Accès aux données | Spring Data JPA, Hibernate |
| Base de données | PostgreSQL |
| Sécurité | Spring Security, JWT |
| Serveur | Tomcat embarqué |
| Gestion des dépendances Java | Maven |
| Gestion des dépendances Web | npm |
| Gestion de versions | Git, GitHub |

---

## ⚙️ 5. Installation et configuration

### 5.1 Prérequis

Avant de lancer le projet, installer :

- Java JDK 21.
- Maven ou utiliser le Maven Wrapper fourni (`mvnw.cmd`).
- PostgreSQL.
- Node.js : version `20.19.0` ou supérieure dans la branche 20, ou `22.12.0` ou supérieure dans la branche 22.
- npm (fourni avec Node.js).
- Flutter SDK et Dart `3.13.5` ou supérieur.
- Android SDK et ADB pour l'application mobile.
- Un éditeur de code, par exemple Visual Studio Code ou IntelliJ IDEA.

Vérifier les installations :

```powershell
java -version
node -v
npm -v
flutter --version
```

Pour vérifier les appareils Android détectés :

```powershell
adb devices
```

Si la commande `adb` n'est pas reconnue sous Windows, utiliser directement son chemin :

```powershell
$adb = "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe"
& $adb devices
```

### 5.2 Configuration de PostgreSQL

Le backend utilise PostgreSQL avec les paramètres par défaut suivants :

- Base de données : `pizza_petes_db`
- Hôte : `localhost`
- Port : `5432`
- Utilisateur : `postgres`

Créer la base de données si elle n'existe pas déjà :

```sql
CREATE DATABASE pizza_petes_db;
```

URL de connexion par défaut :

```text
jdbc:postgresql://localhost:5432/pizza_petes_db
```

Si la base existe déjà, ne pas la recréer. Vérifier simplement que le backend utilise la bonne URL de connexion.

Les variables d'environnement utilisées par le backend sont :

| Variable | Description | Valeur par défaut |
| --- | --- | --- |
| `DB_URL` | URL de connexion PostgreSQL | `jdbc:postgresql://localhost:5432/pizza_petes_db` |
| `DB_USERNAME` | Utilisateur PostgreSQL | `postgres` |
| `DB_PASSWORD` | Mot de passe PostgreSQL | Aucune |
| `JWT_SECRET` | Clé secrète Base64 pour les JWT (minimum 256 bits) | Aucune |
| `ADMIN_EMAIL` | Adresse du compte administrateur | `admin@pizzapetes.tn` |
| `ADMIN_PASSWORD` | Mot de passe administrateur | Aucune |
| `CORS_ORIGIN` | Origine Web autorisée | `http://localhost:5173` |

**Important concernant la sécurité :**

- Ne jamais publier les mots de passe ou la clé JWT sur GitHub.
- Utiliser une clé `JWT_SECRET` Base64 d'au moins 32 octets.
- Conserver exactement la même clé JWT entre les redémarrages du backend. Générer une nouvelle clé invaliderait les jetons déjà distribués aux utilisateurs.
- Le compte administrateur n'est créé que si `ADMIN_PASSWORD` est défini.

### 5.3 Lancement du backend Spring Boot

Ouvrir un premier terminal PowerShell :

```powershell
cd C:\Users\USER\pizza-pete-s\backend
```

Définir les paramètres de connexion et de sécurité :

```powershell
$env:DB_URL = "jdbc:postgresql://localhost:5432/pizza_petes_db"
$env:DB_USERNAME = "postgres"
$env:DB_PASSWORD = "VOTRE_MOT_DE_PASSE_POSTGRES"
$env:JWT_SECRET = "VOTRE_SECRET_BASE64_FIXE"
$env:ADMIN_EMAIL = "admin@pizzapetes.tn"
$env:ADMIN_PASSWORD = "VOTRE_MOT_DE_PASSE_ADMIN"
$env:CORS_ORIGIN = "http://localhost:5173"
```

Remplacer les valeurs fictives par vos propres paramètres.

La valeur de `JWT_SECRET` doit être générée une seule fois, être valide en Base64 et être conservée de manière sécurisée pour les prochains démarrages.

Lancer le backend avec le Maven Wrapper :

```powershell
.\mvnw.cmd spring-boot:run
```

Le backend démarre sur :

```text
http://localhost:8080
```

Laisser ce terminal ouvert pendant l'utilisation des applications.

### 5.4 Lancement du frontend Web React

Ouvrir un deuxième terminal :

```powershell
cd C:\Users\USER\pizza-pete-s\frontend
```

Installer les dépendances :

```powershell
npm install
```

Lancer le serveur Vite :

```powershell
npm run dev
```

Le frontend React est normalement accessible à :

```text
http://localhost:5173
```

Si le port 5173 est déjà occupé, Vite peut automatiquement utiliser un autre port. Vérifier l'adresse affichée dans le terminal.

L'URL de l'API utilisée par React est par défaut :

```text
http://localhost:8080/api
```

La variable facultative `VITE_API_URL` permet de remplacer cette adresse si nécessaire.

### 5.5 Lancement de l'application Flutter

Ouvrir un troisième terminal :

```powershell
cd C:\Users\USER\pizza-pete-s\mobile
```

Installer les dépendances Flutter :

```powershell
flutter pub get
```

#### A. Utilisation avec un téléphone Android physique connecté en USB

Cette méthode a été vérifiée avec un téléphone Android physique.

**1. Préparer le téléphone**

- Activer les options développeur.
- Activer le débogage USB.
- Connecter le téléphone à l'ordinateur.
- Autoriser le débogage USB sur le téléphone.

**2. Vérifier la connexion ADB**

Si `adb` est reconnu :

```powershell
adb devices
```

Sinon, utiliser son chemin complet :

```powershell
$adb = "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe"
& $adb devices
```

Le téléphone doit apparaître avec le statut `device`.

**3. Activer la redirection du port 8080**

```powershell
& $adb reverse tcp:8080 tcp:8080
```

Vérifier la redirection :

```powershell
& $adb reverse --list
```

Résultat attendu :

```text
UsbFfs tcp:8080 tcp:8080
```

Cette redirection permet au téléphone d'accéder au backend exécuté sur l'ordinateur via `127.0.0.1:8080`.

**4. Lancer l'application Flutter**

Remplacer `DEVICE_ID` par l'identifiant affiché par `adb devices` :

```powershell
flutter run -d DEVICE_ID --dart-define=API_BASE=http://127.0.0.1:8080/api
```

**Important :** si le téléphone est débranché puis reconnecté, réexécuter la commande `adb reverse`.

Garder le backend démarré sur l'ordinateur pendant toute l'utilisation de l'application.

#### B. Utilisation avec un émulateur Android

Depuis le dossier `mobile`, vérifier les appareils disponibles :

```powershell
flutter devices
```

Lancer l'application :

```powershell
flutter run --dart-define=API_BASE=http://10.0.2.2:8080/api
```

L'adresse `10.0.2.2` permet à l'émulateur Android d'accéder au backend exécuté sur l'ordinateur.

#### C. Utilisation avec Chrome

Le frontend React utilise normalement le port `5173`.

Pour éviter le conflit, lancer Flutter Web sur le port `5174` :

```powershell
flutter run -d chrome --web-port=5174 --dart-define=API_BASE=http://localhost:8080/api
```

**Configuration CORS obligatoire :**

Le backend accepte une seule origine via `CORS_ORIGIN`.

Pour utiliser Flutter Web sur `5174`, arrêter le backend et le relancer avec :

```powershell
$env:CORS_ORIGIN = "http://localhost:5174"
.\mvnw.cmd spring-boot:run
```

Dans cette configuration, React sur `5173` ne sera pas autorisé simultanément par CORS.

Pour utiliser React, remettre :

```powershell
$env:CORS_ORIGIN = "http://localhost:5173"
```

---

## 🚀 6. Lancement complet du projet

Le projet utilise trois terminaux PowerShell indépendants.

### Terminal 1 — Backend Spring Boot

```powershell
cd C:\Users\USER\pizza-pete-s\backend

$env:DB_URL = "jdbc:postgresql://localhost:5432/pizza_petes_db"
$env:DB_USERNAME = "postgres"
$env:DB_PASSWORD = "VOTRE_MOT_DE_PASSE_POSTGRES"
$env:JWT_SECRET = "VOTRE_SECRET_BASE64_FIXE"
$env:ADMIN_EMAIL = "admin@pizzapetes.tn"
$env:ADMIN_PASSWORD = "VOTRE_MOT_DE_PASSE_ADMIN"
$env:CORS_ORIGIN = "http://localhost:5173"

.\mvnw.cmd spring-boot:run
```

### Terminal 2 — Frontend React

```powershell
cd C:\Users\USER\pizza-pete-s\frontend

npm install
npm run dev
```

Adresse habituelle :

```text
http://localhost:5173
```

### Terminal 3 — Application mobile Android USB

```powershell
cd C:\Users\USER\pizza-pete-s\mobile

flutter pub get

$adb = "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe"

& $adb devices

& $adb reverse tcp:8080 tcp:8080

& $adb reverse --list

flutter devices
```

Lancer ensuite l'application en remplaçant `DEVICE_ID` par l'identifiant du téléphone :

```powershell
flutter run -d DEVICE_ID --dart-define=API_BASE=http://127.0.0.1:8080/api
```

### Vérifications avant les tests

Avant d'utiliser les fonctionnalités de Pizza Pete's, vérifier que :

1. PostgreSQL fonctionne et que la base `pizza_petes_db` existe.
2. Le backend Spring Boot a démarré sur le port `8080`.
3. Le frontend React fonctionne sur le port `5173` si nécessaire.
4. Le téléphone est détecté par ADB.
5. La redirection USB `tcp:8080` est active.
6. Flutter a été lancé avec la bonne adresse API.

**Remarque :** les applications Android natives ne sont pas soumises à la politique CORS du navigateur. La configuration CORS concerne notamment React et Flutter Web.

---

## 🔌 7. API REST

Le backend expose une API REST utilisée par les applications Web et mobile.

**Adresse de base :**

```text
http://localhost:8080/api
```

Les échanges utilisent le format JSON.

### Principales catégories de fonctionnalités

| Catégorie | Description |
| --- | --- |
| Authentification | Inscription et connexion |
| Utilisateurs | Gestion des comptes |
| Catalogue | Consultation des pizzas |
| Personnalisation | Gestion des pâtes, tailles et ingrédients |
| Panier | Ajout, modification et suppression d'articles |
| Commandes | Création et consultation des commandes |
| Favoris | Gestion des pizzas favorites |
| Administration | Fonctionnalités réservées aux administrateurs |

Les routes exactes sont définies dans les contrôleurs REST du dossier `backend/src/main/java`.

---

## 🔐 8. Sécurité

La sécurité de l'application repose sur plusieurs mécanismes :

- **Spring Security :** contrôle l'accès aux ressources.
- **JWT :** permet de transmettre un jeton d'authentification.
- **Gestion des rôles :** distingue les autorisations des clients et des administrateurs.
- **Validation des données :** contrôle les informations reçues par le backend.
- **Variables d'environnement :** protège les informations sensibles de configuration.
- **CORS :** contrôle les origines autorisées à communiquer avec l'API.

Pour un déploiement en production, il est nécessaire d'utiliser HTTPS et de configurer correctement les secrets, les accès et les paramètres de sécurité.

---

## 🧪 9. Tests et vérifications

### Backend

Depuis le dossier `backend` :

```powershell
.\mvnw.cmd test
```

### Frontend Web

Depuis le dossier `frontend` :

```powershell
npm install
npm run build
```

### Application mobile

Depuis le dossier `mobile` :

```powershell
flutter pub get
flutter analyze
flutter test
```

Ces commandes permettent respectivement de vérifier les dépendances, d'analyser le code Flutter et d'exécuter les tests disponibles.

---

## ⚠️ 10. Problèmes fréquents

### Le backend ne démarre pas

Vérifier :

- Que PostgreSQL est démarré.
- Que le nom de la base de données est correct.
- Que `DB_PASSWORD` est correct.
- Que `JWT_SECRET` est défini et valide en Base64.
- Que le port 8080 n'est pas déjà utilisé.

### Le frontend ne démarre pas

Vérifier que les dépendances sont installées :

```powershell
npm install
```

Puis relancer :

```powershell
npm run dev
```

### Le téléphone ne détecte pas le backend

Vérifier que :

1. Le backend fonctionne sur le port 8080.
2. Le téléphone est détecté par ADB :

```powershell
adb devices
```

1. La redirection ADB est active :

```powershell
adb reverse --list
```

1. L'application a été lancée avec la bonne adresse :

```text
http://127.0.0.1:8080/api
```

Si `adb` n'est pas reconnu, utiliser son chemin complet :

```powershell
$adb = "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe"
& $adb reverse tcp:8080 tcp:8080
```

Si le téléphone est débranché puis reconnecté, réactiver la redirection ADB.

### Erreur de connexion sur l'émulateur

Utiliser :

```text
http://10.0.2.2:8080/api
```

Ne pas utiliser `127.0.0.1` comme adresse du backend dans l'émulateur Android.

### Erreur CORS sur Flutter Web

Vérifier que `CORS_ORIGIN` correspond exactement à l'origine utilisée par le navigateur, notamment le port.

La configuration actuelle accepte une seule origine.

### Port déjà utilisé

Vérifier qu'aucune autre application n'utilise le port concerné avant de relancer le serveur.

---

## 📋 11. Limites et évolutions possibles

Les évolutions possibles du projet comprennent :

- Amélioration du suivi des commandes.
- Ajout de fonctionnalités de recommandation.
- Renforcement des tests automatisés.
- Optimisation des performances.
- Déploiement du backend et de la base de données sur un serveur distant.
- Configuration HTTPS pour la production.
- Publication de l'application mobile.

Les fonctionnalités réellement disponibles dépendent de la version du code livrée par l'équipe.

---

## 👥 12. Équipe du projet

**Projet :** Pizza Pete's  
**Année universitaire :** 2026–2027  
**Méthodologie :** Scrum  
**Gestion du projet :** Jira

Projet réalisé dans le cadre d'un travail universitaire collaboratif.

---

## 📄 Licence

Projet académique. Toute utilisation ou redistribution doit respecter les conditions définies par l'équipe.
