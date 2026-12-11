import { EXTRA } from "./i18nAdmin.js";
import { PAGES } from "./i18nPages.js";

export const TRANSLATIONS = {
  fr: {
    menu: "Menu",
    composer: "Composer",
    orders: "Mes commandes",
    profile: "Mon profil",
    admin: "Admin",
    jackpot: "Jackpot",
    adminCatalogue: "Catalogue",
    adminJackpot: "Caisse",
    login: "Se connecter",
    logout: "Déconnexion",
    loginRequired: "Veuillez vous connecter pour valider votre commande.",
    accountCreated: "Compte créé avec succès ! Connectez-vous avec votre email et mot de passe.",
  },
  en: {
    menu: "Menu",
    composer: "Build Pizza",
    orders: "My Orders",
    profile: "My Profile",
    admin: "Admin",
    jackpot: "Jackpot",
    adminCatalogue: "Catalogue",
    adminJackpot: "Desk",
    login: "Sign In",
    logout: "Logout",
    loginRequired: "Please sign in to confirm your order.",
    accountCreated: "Account created successfully! Sign in with your email and password.",
  },
  ar: {
    menu: "القائمة",
    composer: "اصنع بيتزا",
    orders: "طلباتي",
    profile: "حسابي",
    admin: "الإدارة",
    jackpot: "جاكبوت",
    adminCatalogue: "الكتالوج",
    adminJackpot: "صندوق الجاكبوت",
    login: "تسجيل الدخول",
    logout: "خروج",
    loginRequired: "يرجى تسجيل الدخول لتأكيد طلبك.",
    accountCreated: "تم إنشاء الحساب بنجاح! قم بتسجيل الدخول.",
  },
};

// Textes des pages Jackpot et administration
for (const lang of Object.keys(EXTRA)) {
  Object.assign(TRANSLATIONS[lang], EXTRA[lang]);
}

// Textes des pages client
for (const lang of Object.keys(PAGES)) {
  Object.assign(TRANSLATIONS[lang], PAGES[lang]);
}
