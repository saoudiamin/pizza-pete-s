/// Pages de l'application (équivalent de l'état `page` de App.jsx).
enum AppPage {
  menu,
  details,
  composer,
  cart,
  orders,
  profile,
  jackpot,
  login,
  register,
}

/// Fonction de navigation passée aux pages : go(AppPage.details, pizzaId: 3).
typedef Navigate = void Function(AppPage page, {int? pizzaId});
