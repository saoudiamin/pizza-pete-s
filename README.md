# Pizza Pete's

pizza-pete/
├── front/   React (Vite) — sources (pour modifier le front)
└── back/    Spring Boot — contient déjà le front compilé dans src/main/resources/static

## Lancer (Spring Boot uniquement, sans Node)
```powershell
cd back
$env:DB_PASSWORD="ton_mdp"
$env:JWT_SECRET=[Convert]::ToBase64String((1..32 | % {Get-Random -Max 256}))
mvn spring-boot:run
```
Puis ouvrir http://localhost:8080
Base PostgreSQL attendue : `pizzapetes` (psql -U postgres -c "CREATE DATABASE pizzapetes;")
Compte admin de test : admin@pizzapetes.tn / Admin123!

## Modifier le front (nécessite Node)
```powershell
cd front
copy .env.example .env
npm install
npm run dev          # http://localhost:5173
```
Pour mettre à jour le back après modification :
```powershell
echo "VITE_API_URL=/api" > .env.production
npm run build
Copy-Item -Recurse -Force dist\* ..\back\src\main\resources\static\
del .env.production
```
