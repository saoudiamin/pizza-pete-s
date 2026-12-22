import 'package:flutter/material.dart';
import '../theme/app_theme.dart';

const String currency = 'DT';

/// 12.5 -> "12.50 DT"
String money(num value) => '${value.toStringAsFixed(2)} $currency';

/// Date lisible : 18/12/2026 16:29
String formatDate(DateTime d) {
  String two(int n) => n.toString().padLeft(2, '0');
  return '${two(d.day)}/${two(d.month)}/${d.year} ${two(d.hour)}:${two(d.minute)}';
}

/// En-tête de page : petit titre rouge, grand titre, sous-titre.
class PageHeader extends StatelessWidget {
  final String eyebrow;
  final String title;
  final String? subtitle;

  const PageHeader({
    super.key,
    required this.eyebrow,
    required this.title,
    this.subtitle,
  });

  @override
  Widget build(BuildContext context) {
    final p = Pal.of(context);
    return Padding(
      padding: const EdgeInsets.only(bottom: 18),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            eyebrow,
            style: TextStyle(
              color: p.accent,
              fontSize: 12,
              fontWeight: FontWeight.w800,
              letterSpacing: 1.6,
            ),
          ),
          const SizedBox(height: 4),
          Text(
            title,
            style: TextStyle(
              color: p.ink,
              fontSize: 30,
              height: 1.1,
              fontWeight: FontWeight.w900,
              letterSpacing: 0.4,
            ),
          ),
          if (subtitle != null) ...[
            const SizedBox(height: 8),
            Text(subtitle!,
                style: TextStyle(color: p.muted, fontSize: 14, height: 1.4)),
          ],
        ],
      ),
    );
  }
}

/// Carte avec bordure arrondie (équivalent de .pp-card).
class PpCard extends StatelessWidget {
  final Widget child;
  final EdgeInsetsGeometry padding;
  final VoidCallback? onTap;
  final bool selected;

  const PpCard({
    super.key,
    required this.child,
    this.padding = const EdgeInsets.all(16),
    this.onTap,
    this.selected = false,
  });

  @override
  Widget build(BuildContext context) {
    final p = Pal.of(context);
    return Material(
      color: p.surface,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(AppTheme.radius),
        side: BorderSide(
          color: selected ? p.accent : p.border,
          width: selected ? 1.8 : 1,
        ),
      ),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: onTap,
        child: Padding(padding: padding, child: child),
      ),
    );
  }
}

/// Bandeau de message : succès (vert) ou erreur (rouge), avec action optionnelle.
class NoticeBanner extends StatelessWidget {
  final bool ok;
  final String text;
  final String? actionLabel;
  final VoidCallback? onAction;

  const NoticeBanner({
    super.key,
    required this.ok,
    required this.text,
    this.actionLabel,
    this.onAction,
  });

  @override
  Widget build(BuildContext context) {
    final p = Pal.of(context);
    final fg = ok ? p.ok : p.danger;
    return Container(
      width: double.infinity,
      margin: const EdgeInsets.only(bottom: 14),
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(
        color: ok ? p.okSoft : p.dangerSoft,
        borderRadius: BorderRadius.circular(14),
        border: Border.all(color: fg.withAlpha(90)),
      ),
      child: Row(
        children: [
          Expanded(
            child: Text(text,
                style: TextStyle(color: fg, fontWeight: FontWeight.w600)),
          ),
          if (actionLabel != null && onAction != null)
            TextButton(onPressed: onAction, child: Text(actionLabel!)),
        ],
      ),
    );
  }
}

class LoadingView extends StatelessWidget {
  final String? label;
  const LoadingView({super.key, this.label});

  @override
  Widget build(BuildContext context) {
    final p = Pal.of(context);
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(32),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            CircularProgressIndicator(color: p.accent),
            if (label != null) ...[
              const SizedBox(height: 14),
              Text(label!, style: TextStyle(color: p.muted)),
            ],
          ],
        ),
      ),
    );
  }
}

/// Carte « rien à afficher » avec bouton optionnel.
class EmptyState extends StatelessWidget {
  final String text;
  final String? actionLabel;
  final VoidCallback? onAction;
  final String emoji;

  const EmptyState({
    super.key,
    required this.text,
    this.actionLabel,
    this.onAction,
    this.emoji = '🍕',
  });

  @override
  Widget build(BuildContext context) {
    final p = Pal.of(context);
    return PpCard(
      padding: const EdgeInsets.all(28),
      child: SizedBox(
        width: double.infinity,
        child: Column(
          children: [
            Text(emoji, style: const TextStyle(fontSize: 40)),
            const SizedBox(height: 10),
            Text(text,
                textAlign: TextAlign.center,
                style: TextStyle(color: p.muted, fontSize: 15)),
            if (actionLabel != null && onAction != null) ...[
              const SizedBox(height: 16),
              FilledButton(onPressed: onAction, child: Text(actionLabel!)),
            ],
          ],
        ),
      ),
    );
  }
}

/// Sélecteur de quantité  − 2 +
class QtyStepper extends StatelessWidget {
  final int value;
  final ValueChanged<int> onChanged;
  final int min;
  final bool enabled;

  const QtyStepper({
    super.key,
    required this.value,
    required this.onChanged,
    this.min = 0,
    this.enabled = true,
  });

  @override
  Widget build(BuildContext context) {
    final p = Pal.of(context);
    Widget btn(IconData icon, VoidCallback? onTap) => InkWell(
          onTap: onTap,
          borderRadius: BorderRadius.circular(999),
          child: Padding(
            padding: const EdgeInsets.all(8),
            child: Icon(icon, size: 20, color: onTap == null ? p.border : p.accent),
          ),
        );
    return Container(
      decoration: BoxDecoration(
        border: Border.all(color: p.border),
        borderRadius: BorderRadius.circular(999),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          btn(Icons.remove,
              enabled && value > min ? () => onChanged(value - 1) : null),
          SizedBox(
            width: 30,
            child: Text('$value',
                textAlign: TextAlign.center,
                style: TextStyle(
                    color: p.ink, fontWeight: FontWeight.w800, fontSize: 15)),
          ),
          btn(Icons.add, enabled ? () => onChanged(value + 1) : null),
        ],
      ),
    );
  }
}

/// Pastille (statut de commande, « Inclus », « Retiré »…).
class Pill extends StatelessWidget {
  final String text;
  final IconData? icon;
  final bool danger;

  const Pill({super.key, required this.text, this.icon, this.danger = false});

  @override
  Widget build(BuildContext context) {
    final p = Pal.of(context);
    final fg = danger ? p.danger : p.accent;
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
      decoration: BoxDecoration(
        color: danger ? p.dangerSoft : p.accentSoft,
        borderRadius: BorderRadius.circular(999),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          if (icon != null) ...[
            Icon(icon, size: 13, color: fg),
            const SizedBox(width: 4),
          ],
          Text(text,
              style: TextStyle(
                  color: fg, fontSize: 12, fontWeight: FontWeight.w800)),
        ],
      ),
    );
  }
}

/// Option sélectionnable (taille, pâte, pizza de base).
class ChoiceTile extends StatelessWidget {
  final bool selected;
  final VoidCallback onTap;
  final Widget child;
  final EdgeInsetsGeometry padding;

  const ChoiceTile({
    super.key,
    required this.selected,
    required this.onTap,
    required this.child,
    this.padding = const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
  });

  @override
  Widget build(BuildContext context) {
    final p = Pal.of(context);
    return Material(
      color: selected ? p.accentSoft : p.surface,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(16),
        side: BorderSide(
          color: selected ? p.accent : p.border,
          width: selected ? 1.8 : 1,
        ),
      ),
      clipBehavior: Clip.antiAlias,
      child: InkWell(
        onTap: onTap,
        child: Padding(padding: padding, child: child),
      ),
    );
  }
}

/// Titre de section dans une carte (BASE, TAILLE, GARNITURES…).
class SectionTitle extends StatelessWidget {
  final String title;
  final String? hint;
  const SectionTitle(this.title, {super.key, this.hint});

  @override
  Widget build(BuildContext context) {
    final p = Pal.of(context);
    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.baseline,
        textBaseline: TextBaseline.alphabetic,
        children: [
          Text(title,
              style: TextStyle(
                  color: p.ink,
                  fontWeight: FontWeight.w900,
                  fontSize: 16,
                  letterSpacing: 0.8)),
          if (hint != null) ...[
            const SizedBox(width: 8),
            Expanded(
              child: Text(hint!,
                  style: TextStyle(color: p.muted, fontSize: 12),
                  overflow: TextOverflow.ellipsis),
            ),
          ],
        ],
      ),
    );
  }
}
