import 'package:flutter/material.dart';
import '../core/api.dart';
import '../core/theme.dart';
import '../widgets/common.dart';
import 'composer_screen.dart';

class DetailsScreen extends StatelessWidget {
  const DetailsScreen({super.key, required this.id});
  final int id;
  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Détails'), actions: const [CartBadge()]),
        body: AsyncView(
          load: () => Api.pizza(id),
          builder: (p) => ListView(padding: const EdgeInsets.fromLTRB(16, 0, 16, 24), children: [
            Container(
              padding: const EdgeInsets.symmetric(vertical: 24),
              margin: const EdgeInsets.only(bottom: 14),
              decoration: BoxDecoration(color: pink, borderRadius: BorderRadius.circular(28)),
              child: Column(children: [
                // La pizza arrive en tournant.
                TweenAnimationBuilder<double>(
                  tween: Tween(begin: 0, end: 1),
                  duration: const Duration(milliseconds: 900),
                  curve: Curves.easeOutBack,
                  builder: (_, t, c) => Transform.rotate(
                      angle: (1 - t) * 3.1416,
                      child: Transform.scale(scale: .6 + .4 * t, child: c)),
                  child: PizzaThumb(p.image, size: 190),
                ),
                const SizedBox(height: 12),
                Text(p.nom, style: const TextStyle(fontSize: 26, fontWeight: FontWeight.w800)),
                Text('À partir de ${prix(p.prixBase)}',
                    style: const TextStyle(color: red, fontWeight: FontWeight.w700)),
                Padding(
                  padding: const EdgeInsets.fromLTRB(20, 8, 20, 0),
                  child: Text(p.description, textAlign: TextAlign.center),
                ),
              ]),
            ),
            SectionCard(
              title: 'Composition',
              child: Wrap(spacing: 8, runSpacing: 4, children: [
                for (final g in p.garnitures)
                  Chip(label: Text(g.disponible ? g.nom : '${g.nom} (indisponible)')),
              ]),
            ),
            SectionCard(
              title: 'Taille',
              child: Column(children: [
                for (final t in p.tailles) OptionTile(title: t.nom, price: prix(t.prix)),
              ]),
            ),
            SectionCard(
              title: 'Type de pâte',
              child: Column(children: [
                for (final d in p.pates)
                  OptionTile(
                      title: d.nom,
                      subtitle: d.disponible ? null : 'Selon disponibilité',
                      price: d.prix == 0 ? 'Inclus' : '+${prix(d.prix)}'),
              ]),
            ),
            FilledButton(
              onPressed: () => Navigator.push(
                  context, MaterialPageRoute(builder: (_) => ComposerScreen(id: p.id))),
              child: const Text('Personnaliser cette pizza'),
            ),
          ]),
        ),
      );
}
