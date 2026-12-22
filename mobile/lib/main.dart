import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import 'app.dart';
import 'context/auth_context.dart';
import 'context/cart_context.dart';
import 'context/lang_context.dart';
import 'context/theme_context.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();

  final auth = AuthContext();
  final lang = LangContext();
  final theme = ThemeContext();
  final cart = CartContext();

  await Future.wait([auth.init(), lang.init(), theme.init()]);
  cart.attach(auth);

  runApp(
    MultiProvider(
      providers: [
        ChangeNotifierProvider<AuthContext>.value(value: auth),
        ChangeNotifierProvider<LangContext>.value(value: lang),
        ChangeNotifierProvider<ThemeContext>.value(value: theme),
        ChangeNotifierProvider<CartContext>.value(value: cart),
      ],
      child: const PizzaPetesApp(),
    ),
  );
}
