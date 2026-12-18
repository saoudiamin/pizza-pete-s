import 'package:flutter/material.dart';

/// Ouvre un écran en « dépliant » l'élément touché jusqu'au plein écran.
/// [from] = contexte de l'élément (ex. la carte de pizza).
Route<T> expandRoute<T>({required BuildContext from, required WidgetBuilder builder}) {
  final box = from.findRenderObject() as RenderBox;
  final origin = box.localToGlobal(Offset.zero) & box.size;
  return PageRouteBuilder<T>(
    transitionDuration: const Duration(milliseconds: 550),
    reverseTransitionDuration: const Duration(milliseconds: 400),
    pageBuilder: (context, _, __) => builder(context),
    transitionsBuilder: (context, animation, _, child) {
      final screen = MediaQuery.sizeOf(context);
      final t = CurvedAnimation(parent: animation, curve: Curves.easeInOutCubic);
      final content = FadeTransition(
        opacity: CurvedAnimation(parent: animation, curve: const Interval(.35, 1)),
        child: child,
      );
      return AnimatedBuilder(
        animation: t,
        builder: (_, __) => Stack(children: [
          Positioned.fromRect(
            rect: Rect.lerp(origin, Offset.zero & screen, t.value)!,
            child: ClipRRect(
              borderRadius: BorderRadius.circular(20 * (1 - t.value)),
              child: ColoredBox(
                color: Colors.white,
                // Le contenu garde sa taille plein écran, seule la fenêtre grandit.
                child: OverflowBox(
                  alignment: Alignment.topCenter,
                  minWidth: screen.width,
                  maxWidth: screen.width,
                  minHeight: screen.height,
                  maxHeight: screen.height,
                  child: content,
                ),
              ),
            ),
          ),
        ]),
      );
    },
  );
}
