## Application mobile (Flutter)

Le dossier `mobile/` contient l'application mobile de Pizza Pete's. Elle utilise la même API Spring Boot que le site web et reprend l'architecture du dossier `frontend/src/` : chaque fichier web a son équivalent Flutter.

### Architecture de `mobile/lib/`

```
mobile/lib/
├── main.dart                     ← main.jsx (démarre l'application)
├── app.dart                      ← App.jsx (navigation, barre du haut, panier, langue, thème)
├── i18n/
│   ├── translations.dart         ← i18n.js (textes FR / EN / AR)
│   ├── translations_admin.dart   ← i18nAdmin.js (textes du Jackpot)
│   └── translations_pages.dart   ← i18nPages.js (noms du catalogue, statuts)
├── context/
│   ├── auth_context.dart         ← AuthContext.jsx (utilisateur, token, connexion)
│   ├── lang_context.dart         ← langue FR / EN / AR (droite à gauche pour l'arabe)
│   └── theme_context.dart        ← mode clair / sombre
├── services/
│   ├── api.dart                  ← api.jsx (adresse du back, JWT dans chaque requête)
│   ├── auth_service.dart         ← authService.jsx
│   ├── pizza_service.dart        ← pizzaService.jsx
│   ├── cart_service.dart         ← cartService.js
│   ├── order_service.dart        ← commandes, favoris, recommander
│   └── jackpot_service.dart      ← jackpotService.jsx
├── models/                       ← objets de l'API (Pizza, Size, Dough, Topping, Order, CartItem, JackpotState)
├── pages/
│   ├── login_page.dart           ← Login.jsx
│   ├── register_page.dart        ← Register.jsx
│   ├── menu_page.dart            ← MenuPage.jsx
│   ├── pizza_details_page.dart   ← PizzaDetailsPage.jsx
│   ├── composer_page.dart        ← ComposerPage.jsx (Surprise Me inclus)
│   ├── cart_page.dart            ← CartPage.jsx
│   ├── mes_commandes_page.dart   ← MesCommandes.jsx (historique, statut, favoris, recommander)
│   ├── profile_page.dart         ← Profile.jsx
│   └── jackpot_page.dart         ← JackpotPage.jsx
├── widgets/                      ← composants réutilisables (barre du haut, carte pizza, sélecteur de langue)
└── theme/
    └── app_theme.dart            ← styles.css (mêmes couleurs que le site)
```

### Choix techniques

- **État partagé** : paquet `provider` (équivalent de React Context) pour l'utilisateur, la langue et le thème.
- **Navigation** : une page courante gérée dans `app.dart`, comme le `page` state de `App.jsx`.
- **API** : même back que le web. Adresse `http://10.0.2.2:8080/api` sur l'émulateur Android, définie à un seul endroit (`services/api.dart`).
- **Authentification** : JWT stocké sur l'appareil, envoyé dans l'en-tête `Authorization: Bearer`.
- **Langues** : français, anglais et arabe (avec lecture de droite à gauche).
- **Hors périmètre** : les écrans d'administration (catalogue, caisse Jackpot, statut des commandes) restent sur le web.

### Lancer l'application

```
cd mobile
flutter pub get
flutter run
```

Le back doit tourner (`mvn spring-boot:run` dans `backend/`) avec les variables `DB_PASSWORD`, `JWT_SECRET` et `ADMIN_PASSWORD`.

### Répartition

Une page = un fichier dans `pages/`, une page par ticket Jira (label `mobile`). Chacun travaille uniquement dans ses fichiers pour éviter les conflits Git.
