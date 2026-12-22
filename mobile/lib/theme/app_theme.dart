import 'package:flutter/material.dart';

/// Palette Pizza Pete's (mêmes couleurs que le CSS du web), clair et sombre.
class Pal {
  final Color bg;
  final Color surface;
  final Color ink;
  final Color muted;
  final Color border;
  final Color accent;
  final Color accentDark;
  final Color accentSoft;
  final Color ok;
  final Color okSoft;
  final Color danger;
  final Color dangerSoft;

  const Pal._({
    required this.bg,
    required this.surface,
    required this.ink,
    required this.muted,
    required this.border,
    required this.accent,
    required this.accentDark,
    required this.accentSoft,
    required this.ok,
    required this.okSoft,
    required this.danger,
    required this.dangerSoft,
  });

  static const Pal light = Pal._(
    bg: Color(0xFFF6F3EE),
    surface: Colors.white,
    ink: Color(0xFF1D1B19),
    muted: Color(0xFF78716C),
    border: Color(0xFFE7E1D8),
    accent: Color(0xFF8B1B2B),
    accentDark: Color(0xFF701422),
    accentSoft: Color(0xFFF5E6E8),
    ok: Color(0xFF1F7A45),
    okSoft: Color(0xFFE4F3EA),
    danger: Color(0xFFB3261E),
    dangerSoft: Color(0xFFFBE9E7),
  );

  static const Pal dark = Pal._(
    bg: Color(0xFF17130F),
    surface: Color(0xFF221D18),
    ink: Color(0xFFF3EEE8),
    muted: Color(0xFFA8A19A),
    border: Color(0xFF3A332C),
    accent: Color(0xFFD9546A),
    accentDark: Color(0xFFB83F54),
    accentSoft: Color(0xFF3A1F25),
    ok: Color(0xFF6CCB92),
    okSoft: Color(0xFF1C3326),
    danger: Color(0xFFF2887F),
    dangerSoft: Color(0xFF3A201D),
  );

  static Pal of(BuildContext context) =>
      Theme.of(context).brightness == Brightness.dark ? dark : light;
}

class AppTheme {
  static const double radius = 20;

  static ThemeData light() => _build(Pal.light, Brightness.light);
  static ThemeData dark() => _build(Pal.dark, Brightness.dark);

  static ThemeData _build(Pal p, Brightness b) {
    final scheme = ColorScheme.fromSeed(
      seedColor: const Color(0xFF8B1B2B),
      brightness: b,
    ).copyWith(
      primary: p.accent,
      onPrimary: b == Brightness.dark ? const Color(0xFF2A0A10) : Colors.white,
      surface: p.surface,
      onSurface: p.ink,
      error: p.danger,
    );

    OutlineInputBorder border(Color c, [double w = 1]) => OutlineInputBorder(
          borderRadius: BorderRadius.circular(14),
          borderSide: BorderSide(color: c, width: w),
        );

    return ThemeData(
      useMaterial3: true,
      brightness: b,
      colorScheme: scheme,
      scaffoldBackgroundColor: p.bg,
      appBarTheme: AppBarTheme(
        backgroundColor: p.surface,
        foregroundColor: p.ink,
        elevation: 0,
        scrolledUnderElevation: 0,
        centerTitle: true,
        shape: Border(bottom: BorderSide(color: p.border)),
      ),
      cardTheme: CardThemeData(
        color: p.surface,
        elevation: 0,
        margin: EdgeInsets.zero,
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(radius),
          side: BorderSide(color: p.border),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        filled: true,
        fillColor: p.surface,
        contentPadding:
            const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
        border: border(p.border),
        enabledBorder: border(p.border),
        focusedBorder: border(p.accent, 1.6),
        errorBorder: border(p.danger),
        focusedErrorBorder: border(p.danger, 1.6),
      ),
      filledButtonTheme: FilledButtonThemeData(
        style: FilledButton.styleFrom(
          backgroundColor: p.accent,
          foregroundColor: scheme.onPrimary,
          disabledBackgroundColor: p.border,
          minimumSize: const Size(0, 48),
          textStyle: const TextStyle(
              fontWeight: FontWeight.w800, letterSpacing: 0.6, fontSize: 14),
          shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(999)),
        ),
      ),
      outlinedButtonTheme: OutlinedButtonThemeData(
        style: OutlinedButton.styleFrom(
          foregroundColor: p.accent,
          minimumSize: const Size(0, 44),
          side: BorderSide(color: p.accent, width: 1.4),
          textStyle: const TextStyle(
              fontWeight: FontWeight.w800, letterSpacing: 0.6, fontSize: 13),
          shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(999)),
        ),
      ),
      textButtonTheme: TextButtonThemeData(
        style: TextButton.styleFrom(
          foregroundColor: p.accent,
          textStyle: const TextStyle(fontWeight: FontWeight.w700),
        ),
      ),
      navigationBarTheme: NavigationBarThemeData(
        backgroundColor: p.surface,
        indicatorColor: p.accentSoft,
        surfaceTintColor: Colors.transparent,
        labelTextStyle: WidgetStatePropertyAll(
          TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: p.ink),
        ),
      ),
      dividerTheme: DividerThemeData(color: p.border, space: 1),
      snackBarTheme: SnackBarThemeData(
        behavior: SnackBarBehavior.floating,
        backgroundColor: p.ink,
        contentTextStyle: TextStyle(color: p.bg),
      ),
    );
  }
}
