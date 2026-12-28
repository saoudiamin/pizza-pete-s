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
| Backend | Java 21, Spring Boot |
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
- Maven ou utiliser le Maven Wrapper fourni.
- PostgreSQL.
- Node.js et npm.
- Flutter SDK.
- Android SDK pour l'application mobile.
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

### 5.2 Configuration de PostgreSQL

Créer une base de données PostgreSQL destinée au projet.

Exemple :

```sql
CREATE DATABASE pizza_petes;
```

Configurer les informations de connexion dans les variables d'environnement utilisées par le backend.

Les variables principales sont :

| Variable | Description |
| --- | --- |
| `DB_URL` | URL de connexion PostgreSQL |
| `DB_USERNAME` | Utilisateur PostgreSQL |
| `DB_PASSWORD` | Mot de passe PostgreSQL |
| `JWT_SECRET` | Clé secrète utilisée pour les JWT |
| `ADMIN_EMAIL` | Adresse du compte administrateur |
| `ADMIN_PASSWORD` | Mot de passe du compte administrateur |
| `CORS_ORIGIN` | Origine autorisée pour les requêtes Web |

Les valeurs par défaut éventuellement définies dans la configuration du backend restent applicables pour les variables optionnelles.

**Important :** ne jamais publier les vrais mots de passe ou la clé JWT dans GitHub.

### 5.3 Lancement du backend

Ouvrir un terminal PowerShell :

```powershell
cd C:\Users\USER\pizza-pete-s\backend
```

Définir les variables d'environnement :

```powershell
$env:DB_PASSWORD = "VOTRE_MOT_DE_PASSE_POSTGRESQL"
$env:ADMIN_PASSWORD = "VOTRE_MOT_DE_PASSE_ADMIN"
$env:JWT_SECRET = [Convert]::ToBase64String(
    [byte[]](1..32 | ForEach-Object { Get-Random -Maximum 256 })
)
```

Lancer le backend :

```powershell
.\mvnw.cmd spring-boot:run
```

Le backend démarre sur :

```text
http://localhost:8080
```

Laisser ce terminal ouvert pendant l'utilisation des applications.

### 5.4 Lancement du frontend Web

Ouvrir un deuxième terminal :

```powershell
cd C:\Users\USER\pizza-pete-s\frontend
```

Installer les dépendances :

```powershell
npm install
```

Lancer le serveur de développement :

```powershell
npm run dev
```

Le frontend Web est accessible à l'adresse :

```text
http://localhost:5173
```

### 5.5 Lancement de l'application mobile

Ouvrir un troisième terminal :

```powershell
cd C:\Users\USER\pizza-pete-s\mobile
```

Installer les dépendances Flutter :

```powershell
flutter pub get
```

#### A. Utilisation avec un téléphone Android physique

1. Activer les options développeur sur le téléphone.
2. Activer le débogage USB.
3. Brancher le téléphone à l'ordinateur.
4. Vérifier que le téléphone est détecté :

```powershell
adb devices
```

1. Activer le transfert du port 8080 :

```powershell
$adb = "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe"
& $adb reverse tcp:8080 tcp:8080
```

1. Lancer l'application en remplaçant `DEVICE_ID` par l'identifiant affiché par `adb devices` :

```powershell
flutter run -d DEVICE_ID --dart-define=API_BASE=http://127.0.0.1:8080/api
```

L'adresse `127.0.0.1` fonctionne ici grâce à la redirection ADB entre le téléphone et l'ordinateur.

#### B. Utilisation avec un émulateur Android

Pour un émulateur Android, utiliser :

```powershell
flutter run --dart-define=API_BASE=http://10.0.2.2:8080/api
```

L'adresse `10.0.2.2` permet à l'émulateur Android d'accéder au serveur exécuté sur l'ordinateur.

#### C. Utilisation avec Chrome

Pour lancer l'application Flutter dans Chrome :

```powershell
flutter run -d chrome --web-port=5174 --dart-define=API_BASE=http://localhost:8080/api
```

Le port `5174` évite le conflit avec le frontend React qui utilise le port `5173`.

---

## 🚀 6. Tout lancer en une seule fois (Windows)

Depuis la racine du dépôt, après avoir remplacé les deux mots de passe, cette commande ouvre trois terminaux : backend, frontend Web et application mobile.

Le téléphone Android doit être branché en USB et le débogage USB doit être activé.

Exécuter ce script dans PowerShell :

```powershell
$jwt = [Convert]::ToBase64String(
    [byte[]](1..32 | ForEach-Object { Get-Random -Maximum 256 })
)

Start-Process powershell -ArgumentList '-NoExit','-Command',"`$env:DB_PASSWORD='VOTRE_MOT_DE_PASSE_POSTGRESQL'; `$env:ADMIN_PASSWORD='VOTRE_MOT_DE_PASSE_ADMIN'; `$env:JWT_SECRET='$jwt'; cd backend; .\mvnw.cmd spring-boot:run"

Start-Process powershell -ArgumentList '-NoExit','-Command','cd frontend; npm install; npm run dev'

Start-Process powershell -ArgumentList '-NoExit','-Command','cd mobile; flutter pub get; $adb = "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe"; & $adb reverse tcp:8080 tcp:8080; flutter devices'
```

Après l'ouverture des trois terminaux :

1. Vérifier que le backend a bien démarré.
2. Vérifier que le téléphone apparaît dans la liste des appareils Flutter.
3. Récupérer son identifiant.
4. Dans le terminal mobile, lancer :

```powershell
flutter run -d DEVICE_ID --dart-define=API_BASE=http://127.0.0.1:8080/api
```

Le backend doit être prêt avant de tester les fonctionnalités mobiles. Si le téléphone est déconnecté puis reconnecté, réexécuter la commande `adb reverse`.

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
- Que `JWT_SECRET` est défini.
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

### Erreur de connexion sur l'émulateur

Utiliser :

```text
http://10.0.2.2:8080/api
```

Ne pas utiliser `127.0.0.1` comme adresse du backend dans l'émulateur Android.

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
