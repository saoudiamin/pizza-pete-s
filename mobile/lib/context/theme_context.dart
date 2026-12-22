import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';

class ThemeContext extends ChangeNotifier {
  ThemeMode mode = ThemeMode.light;

  bool get isDark => mode == ThemeMode.dark;

  Future<void> init() async {
    final p = await SharedPreferences.getInstance();
    mode = p.getBool('pp_dark') == true ? ThemeMode.dark : ThemeMode.light;
    notifyListeners();
  }

  Future<void> toggle() async {
    mode = isDark ? ThemeMode.light : ThemeMode.dark;
    notifyListeners();
    final p = await SharedPreferences.getInstance();
    await p.setBool('pp_dark', isDark);
  }
}
