import 'dart:convert';
import 'dart:typed_data';
import 'package:flutter/material.dart';
import '../theme/app_theme.dart';

/// "Quatre Fromages" -> "quatre-fromages" (même règle que le web).
String slugify(String input) {
  const from = 'àáâãäåçèéêëìíîïñòóôõöùúûüýÿ';
  const to = 'aaaaaaceeeeiiiinooooouuuuyy';
  final b = StringBuffer();
  for (final ch in input.toLowerCase().split('')) {
    final i = from.indexOf(ch);
    if (ch == 'œ') {
      b.write('oe');
    } else if (ch == 'æ') {
      b.write('ae');
    } else {
      b.write(i >= 0 ? to[i] : ch);
    }
  }
  return b
      .toString()
      .replaceAll(RegExp(r'[^a-z0-9]+'), '-')
      .replaceAll(RegExp(r'^-+|-+$'), '');
}

String pizzaAsset(String name) => 'assets/images/pizza/${slugify(name)}.png';
String toppingAsset(String name) =>
    'assets/images/topping/${slugify(name)}.png';

class _Placeholder extends StatelessWidget {
  final String emoji;
  final double size;
  const _Placeholder(this.emoji, this.size);

  @override
  Widget build(BuildContext context) {
    final p = Pal.of(context);
    return Container(
      color: p.accentSoft,
      alignment: Alignment.center,
      child: Text(emoji, style: TextStyle(fontSize: size)),
    );
  }
}

/// Image d'une pizza : imageUrl du back si présente, sinon l'image embarquée.
class PizzaImage extends StatelessWidget {
  final String name;
  final String imageUrl;
  final double? height;
  final double? width;
  final BoxFit fit;

  const PizzaImage({
    super.key,
    required this.name,
    this.imageUrl = '',
    this.height,
    this.width,
    this.fit = BoxFit.cover,
  });

  @override
  Widget build(BuildContext context) {
    final fallback = _Placeholder('🍕', (height ?? 80) / 2.4);
    Widget asset(String path, Widget onError) => Image.asset(
          path,
          height: height,
          width: width,
          fit: fit,
          errorBuilder: (_, _, _) => onError,
        );

    final embedded = asset(
      pizzaAsset(name),
      asset('assets/images/pizza/margherita.png', fallback),
    );

    if (imageUrl.startsWith('http')) {
      return Image.network(
        imageUrl,
        height: height,
        width: width,
        fit: fit,
        errorBuilder: (_, _, _) => embedded,
      );
    }
    if (imageUrl.startsWith('/images/')) {
      return asset('assets$imageUrl', embedded);
    }
    return embedded;
  }
}

class ToppingImage extends StatelessWidget {
  final String name;
  final double size;
  const ToppingImage({super.key, required this.name, this.size = 40});

  @override
  Widget build(BuildContext context) {
    return ClipRRect(
      borderRadius: BorderRadius.circular(10),
      child: SizedBox(
        width: size,
        height: size,
        child: Image.asset(
          toppingAsset(name),
          fit: BoxFit.cover,
          errorBuilder: (_, _, _) => _Placeholder('🧀', size / 2),
        ),
      ),
    );
  }
}

/// Avatar du profil : accepte l'image en data URL (envoyée par le web) ou une URL http.
class Avatar extends StatelessWidget {
  final String avatarUrl;
  final double size;
  const Avatar({super.key, required this.avatarUrl, this.size = 84});

  Uint8List? _decode() {
    if (!avatarUrl.startsWith('data:image')) return null;
    final comma = avatarUrl.indexOf(',');
    if (comma < 0) return null;
    try {
      return base64Decode(avatarUrl.substring(comma + 1));
    } catch (_) {
      return null;
    }
  }

  @override
  Widget build(BuildContext context) {
    final p = Pal.of(context);
    final bytes = _decode();
    Widget child;
    if (bytes != null) {
      child = Image.memory(bytes,
          fit: BoxFit.cover, errorBuilder: (_, _, _) => _icon(p));
    } else if (avatarUrl.startsWith('http')) {
      child = Image.network(avatarUrl,
          fit: BoxFit.cover, errorBuilder: (_, _, _) => _icon(p));
    } else {
      child = _icon(p);
    }
    return ClipOval(
      child: Container(
        width: size,
        height: size,
        color: p.accentSoft,
        child: child,
      ),
    );
  }

  Widget _icon(Pal p) =>
      Icon(Icons.person_outline, size: size * 0.5, color: p.accent);
}
