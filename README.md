# Pizza Pete's

React (front) + Spring Boot (back) + PostgreSQL.

## Prérequis
- Java 17+, Maven, Node.js, PostgreSQL
- Une base PostgreSQL nommée `pizzapetes` (utilisateur `postgres`)

## 1. Compiler le front (une seule fois, ou après chaque changement)
cd front
"VITE_API_URL=/api" | Out-File -Encoding ascii .env.production
npm install
npm run build
Remove-Item ..\back\src\main\resources\static\* -Recurse -Force
Copy-Item dist\* ..\back\src\main\resources\static\ -Recurse
Remove-Item .env.production, dist -Recurse -Force

## 2. Lancer le back
cd ..\back
$env:DB_PASSWORD="<mot de passe postgres>"
$env:ADMIN_PASSWORD="<mot de passe du compte admin>"
$env:JWT_SECRET=[Convert]::ToBase64String((1..32 | % {Get-Random -Max 256}))
mvn spring-boot:run

Application : http://localhost:8080
Compte admin : admin@pizzapetes.tn (mot de passe = ADMIN_PASSWORD)

## Notes
- Les images des pizzas sont dans front/public/images (nom = pizza, ex. margherita.jpg).
- Les tables et le catalogue (7 pizzas) sont créés automatiquement au premier démarrage.
- /api/auth/register reste à faire (US Créer un compte).
