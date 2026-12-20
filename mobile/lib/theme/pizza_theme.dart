$code = @'
import 'package:flutter/material.dart';

class PizzaColors {
  static const darkBg = Color(0xFF120F0E);
  static const darkSurface = Color(0xFF1D1816);
  static const darkCard = Color(0xFF26201D);
  static const lightBg = Color(0xFFFAF6F2);
  static const lightSurface = Color(0xFFFFFFFF);
  static const terracotta = Color(0xFFE05A2B);
  static const gold = Color(0xFFF2B84B);
  static const cream = Color(0xFFF5ECE3);
  static const muted = Color(0xFF9E8F86);
  static const ok = Color(0xFF2E9E5B);
}

class PizzaTheme {
  static ThemeData dark() {
    const scheme = ColorScheme.dark(
      primary: PizzaColors.terracotta,
      secondary: PizzaColors.gold,
      surface: PizzaColors.darkSurface,
      onSurface: PizzaColors.cream,
    );
    return ThemeData(
      useMaterial3: true,
      colorScheme: scheme,
      scaffoldBackgroundColor: PizzaColors.darkBg,
      cardTheme: CardThemeData(
        color: PizzaColors.darkCard,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(18),
          side: const BorderSide(color: Color(0x26F2B84B)),
        ),
      ),
    );
  }

  static ThemeData light() {
    const scheme = ColorScheme.light(
      primary: PizzaColors.terracotta,
      secondary: PizzaColors.gold,
      surface: PizzaColors.lightSurface,
      onSurface: PizzaColors.darkBg,
    );
    return ThemeData(
      useMaterial3: true,
      colorScheme: scheme,
      scaffoldBackgroundColor: PizzaColors.lightBg,
      cardTheme: CardThemeData(
        color: PizzaColors.lightSurface,
        elevation: 0,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(18),
          side: const BorderSide(color: Color(0x22120F0E)),
        ),
      ),
    );
  }
}
'@
New-Item -ItemType Directory -Force -Path .\lib\theme | Out-Null
Set-Content -Path .\lib\theme\pizza_theme.dart -Value $code -Encoding UTF8
