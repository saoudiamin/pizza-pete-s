import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import 'context/auth_context.dart';
import 'context/lang_context.dart';
import 'context/theme_context.dart';
import 'pages/menu_page.dart';
import 'pages/composer_page.dart';
import 'pages/cart_page.dart';
import 'pages/mes_commandes_page.dart';
import 'pages/profile_page.dart';
import 'pages/jackpot_page.dart';
import 'pages/login_page.dart';
import 'pages/register_page.dart';
import 'pages/pizza_details_page.dart';
import 'theme/app_theme.dart';

class PizzaApp extends StatefulWidget {
  const PizzaApp({super.key});
  @override
  State<PizzaApp> createState() => _PizzaAppState();
}

class MyApp extends PizzaApp {
  const MyApp({super.key});
}

class _PizzaAppState extends State<PizzaApp> {
  String page = 'menu';
  Widget current() {
    switch (page) {
      case 'composer':
        return const ComposerPage();
      case 'cart':
        return const CartPage();
      case 'orders':
        return const MesCommandesPage();
      case 'profile':
        return const ProfilePage();
      case 'jackpot':
        return const JackpotPage();
      default:
        return const MenuPage();
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = context.watch<ThemeContext>();
    final lang = context.watch<LangContext>();
    final auth = context.watch<AuthContext>();
    return MaterialApp(
      title: "Pizza Pete's",
      theme: AppTheme.light,
      darkTheme: AppTheme.dark,
      themeMode: theme.mode,
      builder: (ctx, child) => Directionality(
        textDirection: lang.rtl ? TextDirection.rtl : TextDirection.ltr,
        child: child!,
      ),
      onGenerateRoute: (settings) {
        if (settings.name == '/login') {
          return MaterialPageRoute(builder: (_) => const LoginPage());
        }
        if (settings.name == '/register') {
          return MaterialPageRoute(builder: (_) => const RegisterPage());
        }
        if (settings.name == '/details') {
          return MaterialPageRoute(
            builder: (_) =>
                PizzaDetailsPage(pizzaId: settings.arguments as int),
          );
        }
        return null;
      },
      home: Scaffold(
        appBar: AppBar(
          title: const Text("Pizza Pete's"),
          actions: [
            DropdownButton<String>(
              value: lang.code,
              items: const [
                DropdownMenuItem(value: 'fr', child: Text('FR')),
                DropdownMenuItem(value: 'en', child: Text('EN')),
                DropdownMenuItem(value: 'ar', child: Text('AR')),
              ],
              onChanged: (v) {
                if (v != null) {
                  lang.setLanguage(v);
                }
              },
            ),
            IconButton(
              onPressed: theme.toggle,
              icon: Icon(theme.dark ? Icons.light_mode : Icons.dark_mode),
            ),
            IconButton(
              onPressed: () => setState(() => page = 'cart'),
              icon: const Icon(Icons.shopping_cart),
            ),
            if (auth.loggedIn)
              IconButton(
                onPressed: () => auth.logout(),
                icon: const Icon(Icons.logout),
              ),
          ],
        ),
        body: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 1100),
            child: current(),
          ),
        ),
        bottomNavigationBar: NavigationBar(
          selectedIndex: [
            'menu',
            'composer',
            'orders',
            'profile',
            'jackpot',
          ].indexOf(page).clamp(0, 4),
          onDestinationSelected: (i) => setState(
            () =>
                page = ['menu', 'composer', 'orders', 'profile', 'jackpot'][i],
          ),
          destinations: [
            for (final item in const [
              ('menu', Icons.local_pizza),
              ('composer', Icons.add_circle),
              ('orders', Icons.receipt_long),
              ('profile', Icons.person),
              ('jackpot', Icons.casino),
            ])
              NavigationDestination(
                icon: Icon(item.$2),
                label: lang.tr(item.$1),
              ),
          ],
        ),
      ),
    );
  }
}
