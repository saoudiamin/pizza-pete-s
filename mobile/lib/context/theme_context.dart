import 'package:flutter/material.dart';

class ThemeContext extends ChangeNotifier {
  bool dark = false;
  ThemeMode get mode => dark ? ThemeMode.dark : ThemeMode.light;
  void toggle() {
    dark = !dark;
    notifyListeners();
  }
}
