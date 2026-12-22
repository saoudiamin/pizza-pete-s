import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'context/auth_context.dart';
import 'context/cart_context.dart';
import 'context/lang_context.dart';
import 'context/theme_context.dart';
import 'navigation.dart';
import 'pages/cart_page.dart';
import 'pages/composer_page.dart';
import 'pages/jackpot_page.dart';
import 'pages/login_page.dart';
import 'pages/menu_page.dart';
import 'pages/mes_commandes_page.dart';
import 'pages/pizza_details_page.dart';
import 'pages/profile_page.dart';
import 'pages/register_page.dart';
import 'theme/app_theme.dart';

class PizzaPetesApp extends StatelessWidget {
  const PizzaPetesApp({super.key});

  @override
  Widget build(BuildContext context) {
    final lang = context.watch<LangContext>();
    final theme = context.watch<ThemeContext>();
    return MaterialApp(
      title: "Pizza Pete's",
      debugShowCheckedModeBanner: false,
      theme: AppTheme.light(),
      darkTheme: AppTheme.dark(),
      themeMode: theme.mode,
      // Les textes viennent de LangContext ; seule la direction (RTL pour l'arabe) est imposée ici.
      builder: (context, child) => Directionality(
        textDirection: lang.direction,
        child: child ?? const SizedBox.shrink(),
      ),
      home: const AppShell(),
    );
  }
}

/// Écran principal : barre du haut, page courante, barre de navigation du bas.
/// La navigation fonctionne par état (comme `page` dans App.jsx du web).
class AppShell extends StatefulWidget {
  const AppShell({super.key});

  @override
  State<AppShell> createState() => _AppShellState();
}

class _AppShellState extends State<AppShell> {
  AppPage _page = AppPage.menu;
  int? _pizzaId;

  // Page à retrouver après connexion / inscription.
  AppPage? _returnTo;
  int? _returnPizzaId;

  static const List<AppPage> _tabs = [
    AppPage.menu,
    AppPage.composer,
    AppPage.cart,
    AppPage.orders,
    AppPage.jackpot,
  ];

  void _go(AppPage page, {int? pizzaId}) {
    setState(() {
      final toAuth = page == AppPage.login || page == AppPage.register;
      final fromAuth = _page == AppPage.login || _page == AppPage.register;
      if (toAuth && !fromAuth) {
        _returnTo = _page;
        _returnPizzaId = _pizzaId;
      }
      _page = page;
      _pizzaId = pizzaId;
    });
  }

  void _afterAuth() {
    final target = _returnTo ?? AppPage.menu;
    final id = _returnPizzaId;
    _returnTo = null;
    _returnPizzaId = null;
    _go(target, pizzaId: id);
  }

  void _back() {
    switch (_page) {
      case AppPage.login:
        _go(_returnTo ?? AppPage.menu, pizzaId: _returnPizzaId);
        _returnTo = null;
        _returnPizzaId = null;
        break;
      case AppPage.register:
        _go(AppPage.login);
        break;
      default:
        _go(AppPage.menu);
    }
  }

  bool get _isTab => _tabs.contains(_page) || _page == AppPage.details;
  bool get _showBottomBar => _isTab;

  int get _tabIndex {
    if (_page == AppPage.details) return 0;
    final i = _tabs.indexOf(_page);
    return i < 0 ? 0 : i;
  }

  Widget _body() {
    switch (_page) {
      case AppPage.menu:
        return MenuPage(go: _go);
      case AppPage.details:
        return PizzaDetailsPage(pizzaId: _pizzaId ?? 0, go: _go);
      case AppPage.composer:
        return ComposerPage(initialPizzaId: _pizzaId, go: _go);
      case AppPage.cart:
        return CartPage(go: _go);
      case AppPage.orders:
        return MesCommandesPage(go: _go);
      case AppPage.profile:
        return ProfilePage(go: _go);
      case AppPage.jackpot:
        return JackpotPage(go: _go);
      case AppPage.login:
        return LoginPage(
          onSuccess: _afterAuth,
          onGoRegister: () => _go(AppPage.register),
        );
      case AppPage.register:
        return RegisterPage(
          onSuccess: _afterAuth,
          onGoLogin: () => _go(AppPage.login),
        );
    }
  }

  @override
  Widget build(BuildContext context) {
    final lang = context.watch<LangContext>();
    final theme = context.watch<ThemeContext>();
    final auth = context.watch<AuthContext>();
    final cartCount = context.watch<CartContext>().itemCount;
    final p = Pal.of(context);

    final labels = {
      AppPage.menu: lang.tr('menu'),
      AppPage.composer: lang.tr('composer'),
      AppPage.cart: lang.tr('navCart'),
      AppPage.orders: lang.tr('orders'),
      AppPage.jackpot: lang.tr('jackpot'),
    };
    const icons = {
      AppPage.menu: Icons.local_pizza_outlined,
      AppPage.composer: Icons.tune,
      AppPage.cart: Icons.shopping_bag_outlined,
      AppPage.orders: Icons.receipt_long_outlined,
      AppPage.jackpot: Icons.casino_outlined,
    };

    final showBack = _page == AppPage.details ||
        _page == AppPage.profile ||
        _page == AppPage.login ||
        _page == AppPage.register;

    return PopScope(
      canPop: _page == AppPage.menu,
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop) _back();
      },
      child: Scaffold(
        appBar: AppBar(
          leading: showBack
              ? IconButton(
                  icon: const Icon(Icons.arrow_back),
                  onPressed: _back,
                )
              : null,
          title: Text(
            "PIZZA PETE'S",
            style: TextStyle(
              color: p.accent,
              fontWeight: FontWeight.w900,
              letterSpacing: 1.4,
              fontSize: 20,
            ),
          ),
          actions: [
            PopupMenuButton<String>(
              icon: const Icon(Icons.language),
              tooltip: lang.tr('langLabel'),
              initialValue: lang.lang,
              onSelected: lang.setLang,
              itemBuilder: (_) => const [
                PopupMenuItem(value: 'fr', child: Text('Français')),
                PopupMenuItem(value: 'en', child: Text('English')),
                PopupMenuItem(value: 'ar', child: Text('العربية')),
              ],
            ),
            IconButton(
              tooltip: lang.tr('themeSwitch'),
              icon: Icon(theme.isDark ? Icons.light_mode : Icons.dark_mode),
              onPressed: theme.toggle,
            ),
            IconButton(
              tooltip: auth.isLoggedIn ? lang.tr('profile') : lang.tr('login'),
              icon: Icon(auth.isLoggedIn ? Icons.person : Icons.login),
              onPressed: () =>
                  _go(auth.isLoggedIn ? AppPage.profile : AppPage.login),
            ),
          ],
        ),
        body: SafeArea(
          child: Align(
            alignment: Alignment.topCenter,
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 900),
              child: KeyedSubtree(
                key: ValueKey('${_page.name}-$_pizzaId'),
                child: _body(),
              ),
            ),
          ),
        ),
        bottomNavigationBar: _showBottomBar
            ? NavigationBar(
                selectedIndex: _tabIndex,
                onDestinationSelected: (i) => _go(_tabs[i]),
                destinations: [
                  for (final t in _tabs)
                    NavigationDestination(
                      icon: t == AppPage.cart
                          ? Badge(
                              label: Text('$cartCount'),
                              isLabelVisible: cartCount > 0,
                              child: Icon(icons[t]),
                            )
                          : Icon(icons[t]),
                      label: labels[t] ?? '',
                    ),
                ],
              )
            : null,
      ),
    );
  }
}
