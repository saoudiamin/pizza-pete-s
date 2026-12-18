import 'package:flutter/material.dart';
import '../core/theme.dart';

/// Apparition en fondu + glissement vers le haut. [index] décale les éléments d'une liste.
class FadeSlideIn extends StatelessWidget {
  const FadeSlideIn({super.key, required this.child, this.index = 0});
  final Widget child;
  final int index;
  @override
  Widget build(BuildContext context) => TweenAnimationBuilder<double>(
        tween: Tween(begin: 0, end: 1),
        duration: Duration(milliseconds: 350 + 70 * index.clamp(0, 6)),
        curve: Curves.easeOutCubic,
        builder: (_, t, c) => Opacity(
          opacity: t,
          child: Transform.translate(offset: Offset(0, 24 * (1 - t)), child: c),
        ),
        child: child,
      );
}

/// Bloc gris qui pulse, affiché pendant le chargement.
class Skeleton extends StatefulWidget {
  const Skeleton({super.key, this.height = 100});
  final double height;
  @override
  State<Skeleton> createState() => _SkeletonState();
}

class _SkeletonState extends State<Skeleton> with SingleTickerProviderStateMixin {
  late final c = AnimationController(vsync: this, duration: const Duration(milliseconds: 900))
    ..repeat(reverse: true);
  @override
  void dispose() {
    c.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => FadeTransition(
        opacity: Tween(begin: .4, end: 1.0).animate(c),
        child: Container(
          height: widget.height,
          decoration: BoxDecoration(color: line, borderRadius: BorderRadius.circular(20)),
        ),
      );
}
