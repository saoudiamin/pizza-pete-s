
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import 'animations.dart';
import '../core/theme.dart';
import '../state/cart.dart';

String prix(double v) => '${v.toStringAsFixed(2)} \$';

/// Image de pizza dans un disque rose.
class PizzaThumb extends StatelessWidget {
  const PizzaThumb(
    this.asset, {
    super.key,
    this.size = 72,
    this.heroTag,
  });

  final String asset;
  final double size;
  final Object? heroTag;

  @override
  Widget build(BuildContext context) {
    final disc = _disc();
    return heroTag == null ? disc : Hero(tag: heroTag!, child: disc);
  }

  Widget _disc() => Container(
        width: size,
        height: size,
        padding: EdgeInsets.all(size * .1),
        decoration: const BoxDecoration(
          color: pink,
          shape: BoxShape.circle,
        ),
        child: ClipOval(
          child: Image.asset(
            asset,
            width: size * 0.8,
            height: size * 0.8,
            fit: BoxFit.cover,
            errorBuilder: (context, error, stackTrace) {
              return const Icon(
                Icons.local_pizza,
                color: red,
              );
            },
          ),
        ),
      );
}

/// Bloc blanc arrondi avec titre, utilisé pour chaque rubrique.
class SectionCard extends StatelessWidget {
  const SectionCard({
    super.key,
    required this.title,
    this.hint,
    required this.child,
  });

  final String title;
  final String? hint;
  final Widget child;

  @override
  Widget build(BuildContext context) => FadeSlideIn(
        child: Container(
          width: double.infinity,
          margin: const EdgeInsets.only(bottom: 14),
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: Colors.white,
            borderRadius: BorderRadius.circular(20),
            border: Border.all(color: line),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                title,
                style: const TextStyle(
                  fontSize: 17,
                  fontWeight: FontWeight.w800,
                ),
              ),
              if (hint != null)
                Text(
                  hint!,
                  style: const TextStyle(
                    color: muted,
                    fontSize: 12,
                  ),
                ),
              const SizedBox(height: 12),
              child,
            ],
          ),
        ),
      );
}

/// Carte de choix (taille, pâte) avec prix.
class OptionTile extends StatelessWidget {
  const OptionTile({
    super.key,
    required this.title,
    this.subtitle,
    required this.price,
    this.selected = false,
    this.onTap,
  });

  final String title;
  final String price;
  final String? subtitle;
  final bool selected;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) => Opacity(
        opacity: onTap == null && !selected ? .45 : 1,
        child: InkWell(
          borderRadius: BorderRadius.circular(14),
          onTap: onTap == null
              ? null
              : () {
                  HapticFeedback.selectionClick();
                  onTap!();
                },
          child: AnimatedContainer(
            duration: const Duration(milliseconds: 200),
            margin: const EdgeInsets.only(bottom: 8),
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: selected ? pink : cream,
              borderRadius: BorderRadius.circular(14),
              border: Border.all(
                color: selected ? red : line,
                width: selected ? 1.5 : 1,
              ),
            ),
            child: Row(
              children: [
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        title,
                        style: const TextStyle(
                          fontWeight: FontWeight.w700,
                        ),
                      ),
                      if (subtitle != null)
                        Text(
                          subtitle!,
                          style: const TextStyle(
                            color: muted,
                            fontSize: 12,
                          ),
                        ),
                    ],
                  ),
                ),
                Text(
                  price,
                  style: const TextStyle(
                    fontWeight: FontWeight.w700,
                    color: red,
                  ),
                ),
              ],
            ),
          ),
        ),
      );
}

/// Badge du panier.
class CartBadge extends StatelessWidget {
  const CartBadge({super.key});

  @override
  Widget build(BuildContext context) => ListenableBuilder(
        listenable: cart,
        builder: (_, __) => Padding(
          padding: const EdgeInsets.only(right: 20),
          child: TweenAnimationBuilder<double>(
            key: ValueKey(cart.count),
            tween: Tween(begin: 1.5, end: 1),
            duration: const Duration(milliseconds: 450),
            curve: Curves.elasticOut,
            builder: (_, s, c) => Transform.scale(
              scale: s,
              child: c,
            ),
            child: Badge(
              label: Text('${cart.count}'),
              isLabelVisible: cart.count > 0,
              child: const Icon(Icons.shopping_bag_outlined),
            ),
          ),
        ),
      );
}

/// Gère chargement, erreur et « Réessayer » pour tout appel API.
class AsyncView<T> extends StatefulWidget {
  const AsyncView({
    super.key,
    required this.load,
    required this.builder,
  });

  final Future<T> Function() load;
  final Widget Function(T data) builder;

  @override
  State<AsyncView<T>> createState() => _AsyncViewState<T>();
}

class _AsyncViewState<T> extends State<AsyncView<T>> {
  late Future<T> future = widget.load();

  @override
  Widget build(BuildContext context) => FutureBuilder<T>(
        future: future,
        builder: (_, s) {
          if (s.connectionState != ConnectionState.done) {
            return const _Loading();
          }

          if (s.hasError) {
            return Center(
              child: Padding(
                padding: const EdgeInsets.all(24),
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    const Icon(
                      Icons.cloud_off,
                      size: 40,
                      color: muted,
                    ),
                    const SizedBox(height: 8),
                    Text(
                      '${s.error}',
                      textAlign: TextAlign.center,
                    ),
                    TextButton(
                      onPressed: () => setState(() {
                        future = widget.load();
                      }),
                      child: const Text('Réessayer'),
                    ),
                  ],
                ),
              ),
            );
          }

          return widget.builder(s.data as T);
        },
      );
}

class _Loading extends StatelessWidget {
  const _Loading();

  @override
  Widget build(BuildContext context) => ListView(
        physics: const NeverScrollableScrollPhysics(),
        padding: const EdgeInsets.all(16),
        children: [
          for (var i = 0; i < 5; i++)
            const Padding(
              padding: EdgeInsets.only(bottom: 12),
              child: Skeleton(),
            ),
        ],
      );
}

/// Prix qui défile vers sa nouvelle valeur.
class AnimatedPrice extends StatelessWidget {
  const AnimatedPrice(
    this.value, {
    super.key,
    this.prefix = '',
  });

  final double value;
  final String prefix;

  @override
  Widget build(BuildContext context) => TweenAnimationBuilder<double>(
        tween: Tween(end: value),
        duration: const Duration(milliseconds: 350),
        curve: Curves.easeOut,
        builder: (_, v, __) => Text('$prefix${prix(v)}'),
      );
}
