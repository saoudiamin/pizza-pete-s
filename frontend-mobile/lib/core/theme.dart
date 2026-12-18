import 'package:flutter/material.dart';

/// Charte graphique (reprise du site React). À modifier ici uniquement.
const cream = Color(0xFFFAF5EC);
const red = Color(0xFFB3203A);
const pink = Color(0xFFF2D7D9);
const ink = Color(0xFF1B1B1B);
const muted = Color(0xFF6D6D6D);
const line = Color(0xFFE8E0D2);

ThemeData buildTheme() => ThemeData(
      useMaterial3: true,
      colorScheme: ColorScheme.fromSeed(seedColor: red, surface: cream).copyWith(primary: red),
      scaffoldBackgroundColor: cream,
      appBarTheme: const AppBarTheme(
        backgroundColor: cream,
        foregroundColor: ink,
        scrolledUnderElevation: 0,
        centerTitle: false,
        titleTextStyle: TextStyle(fontSize: 22, fontWeight: FontWeight.w800, color: red),
      ),
      filledButtonTheme: FilledButtonThemeData(
        style: FilledButton.styleFrom(
          minimumSize: const Size.fromHeight(52),
          shape: const StadiumBorder(),
          textStyle: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16),
        ),
      ),
      snackBarTheme: const SnackBarThemeData(
        behavior: SnackBarBehavior.floating,
        backgroundColor: ink,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.all(Radius.circular(14))),
      ),
      chipTheme: ChipThemeData(
        shape: const StadiumBorder(),
        side: const BorderSide(color: line),
        backgroundColor: Colors.white,
        selectedColor: pink,
        checkmarkColor: red,
      ),
    );
