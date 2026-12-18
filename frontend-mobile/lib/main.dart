import 'package:flutter/material.dart';
import 'core/theme.dart';
import 'screens/menu_screen.dart';
import 'state/cart.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  cart.load();

  runApp(MaterialApp(
    title: 'Pizza Pete’s',
    debugShowCheckedModeBanner: false,
    theme: buildTheme(),
    home: const MenuScreen(),
  ));
}
