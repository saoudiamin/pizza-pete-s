import 'package:flutter/material.dart';
import 'dart:math';
import 'package:flutter/services.dart';
import '../core/api.dart';
import '../core/theme.dart';
import '../logic/surprise.dart';
import '../models/pizza.dart';
import '../state/cart.dart';
import '../widgets/animations.dart';
import '../widgets/common.dart';

/// Écran de composition : choix de la base, « Surprise me », puis [_Form].
class ComposerScreen extends StatefulWidget {
  const ComposerScreen({super.key, this.id});
  final int? id; // pizza de départ (sinon la première du menu)
  @override
  State<ComposerScreen> createState() => _ComposerScreenState();
}

class _ComposerScreenState extends State<ComposerScreen> {
  int? baseId;
  Surprise? surprise;
  int nonce = 0; // change à chaque nouveau choix pour recréer le formulaire
  bool busy = false;

  void _setBase(int id, [Surprise? s]) => setState(() {
        baseId = id;
        surprise = s;
        nonce++;
      });

  Future<void> _surprise(List<Pizza> menu, List<Option> garnitures) async {
    setState(() => busy = true);
    try {
      final details = await Api.pizza(menu[Random().nextInt(menu.length)].id);
      _setBase(details.id, pickSurprise(details, garnitures));
    } catch (e) {
      if (mounted) ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('$e')));
    }
    if (mounted) setState(() => busy = false);
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Composez votre pizza'), actions: const [CartBadge()]),
        body: AsyncView<(List<Pizza>, List<Option>)>(
          load: () async => (await Api.menu(), await Api.garnitures()),
          builder: (d) {
            final (menu, garnitures) = d;
            if (menu.isEmpty) return const Center(child: Text('Aucune pizza disponible.'));
            final current = menu.firstWhere((p) => p.id == (baseId ?? widget.id),
                orElse: () => menu.first);
            return Column(children: [
              Padding(
                padding: const EdgeInsets.fromLTRB(16, 0, 16, 8),
                child: OutlinedButton.icon(
                  onPressed: busy ? null : () => _surprise(menu, garnitures),
                  icon: AnimatedRotation(
                      turns: busy ? 2 : 0,
                      duration: const Duration(milliseconds: 800),
                      child: const Icon(Icons.auto_awesome)),
                  label: Text(busy ? 'Un instant…' : 'Surprise me'),
                  style: OutlinedButton.styleFrom(
                      minimumSize: const Size.fromHeight(48),
                      shape: const StadiumBorder(),
                      side: const BorderSide(color: red)),
                ),
              ),
              if (surprise != null)
                FadeSlideIn(
                  key: ValueKey(nonce),
                  child: Container(
                  margin: const EdgeInsets.fromLTRB(16, 0, 16, 8),
                  padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                  decoration:
                      BoxDecoration(color: pink, borderRadius: BorderRadius.circular(14)),
                  child: Row(children: [
                    Expanded(child: Text('Surprise : ${current.nom}',
                        style: const TextStyle(fontWeight: FontWeight.w700))),
                    TextButton(
                        onPressed: busy ? null : () => _surprise(menu, garnitures),
                        child: const Text('Une autre')),
                  ]),
                )),
              _BaseSelector(menu: menu, selectedId: current.id, onSelect: _setBase),
              Expanded(
                child: AsyncView<Pizza>(
                  key: ValueKey('${current.id}-$nonce'),
                  load: () => Api.pizza(current.id),
                  builder: (p) => FadeSlideIn(
                      child: _Form(pizza: p, garnitures: garnitures, preset: surprise)),
                ),
              ),
            ]);
          },
        ),
      );
}

class _BaseSelector extends StatelessWidget {
  const _BaseSelector({required this.menu, required this.selectedId, required this.onSelect});
  final List<Pizza> menu;
  final int selectedId;
  final void Function(int) onSelect;
  @override
  Widget build(BuildContext context) => SizedBox(
        height: 110,
        child: ListView.separated(
          scrollDirection: Axis.horizontal,
          padding: const EdgeInsets.symmetric(horizontal: 16),
          itemCount: menu.length,
          separatorBuilder: (_, __) => const SizedBox(width: 12),
          itemBuilder: (_, i) {
            final p = menu[i], on = p.id == selectedId;
            return GestureDetector(
              onTap: () => onSelect(p.id),
              child: SizedBox(
                width: 80,
                child: Column(children: [
                  Container(
                    decoration: BoxDecoration(
                        shape: BoxShape.circle,
                        border: Border.all(color: on ? red : Colors.transparent, width: 2)),
                    child: PizzaThumb(p.image, size: 62),
                  ),
                  Text(p.nom,
                      maxLines: 2,
                      textAlign: TextAlign.center,
                      overflow: TextOverflow.ellipsis,
                      style: TextStyle(
                          fontSize: 11, fontWeight: on ? FontWeight.w800 : FontWeight.w500)),
                ]),
              ),
            );
          },
        ),
      );
}

class _Form extends StatefulWidget {
  const _Form({required this.pizza, required this.garnitures, this.preset});
  final Pizza pizza;
  final List<Option> garnitures;
  final Surprise? preset;
  @override
  State<_Form> createState() => _FormState();
}

class _FormState extends State<_Form> {
  Pizza get p => widget.pizza;
  late Option taille = _pick(p.tailles, widget.preset?.tailleId, 'Moyenne');
  late Option pate = _pick(p.pates.where((d) => d.disponible), widget.preset?.pateId, 'Classique');
  late final recette = {for (final g in p.garnitures) g.id};
  late final choisies = {...recette, ...?widget.preset?.ajouts};
  int qty = 1;
  bool busy = false;

  Option _pick(Iterable<Option> l, int? id, String defaut) => l.firstWhere(
      (o) => o.id == id, orElse: () => l.firstWhere((o) => o.nom == defaut, orElse: () => l.first));

  Iterable<Option> get ajouts =>
      widget.garnitures.where((g) => choisies.contains(g.id) && !recette.contains(g.id));

  /// Aperçu uniquement : le backend recalcule le prix officiel.
  double get total => (taille.prix + pate.prix + ajouts.fold(0.0, (s, g) => s + g.prix)) * qty;

  Future<void> _ajouter() async {
    setState(() => busy = true);
    final messenger = ScaffoldMessenger.of(context);
    String message;
    try {
      final result = await Api.valider({
        'pizzaId': p.id,
        'tailleId': taille.id,
        'pateId': pate.id,
        'quantite': qty,
        'garnitures': [
          for (final g in ajouts) {'garnitureId': g.id, 'action': 'AJOUT'},
          for (final id in recette.difference(choisies)) {'garnitureId': id, 'action': 'RETRAIT'},
        ],
      });
      await cart.add(result);
      HapticFeedback.mediumImpact();
      message = 'Ajouté au panier : $qty × ${p.nom}';
    } catch (e) {
      message = '$e';
    }
    messenger.showSnackBar(SnackBar(content: Text(message)));
    if (mounted) setState(() => busy = false);
  }

  @override
  Widget build(BuildContext context) => Column(children: [
        Expanded(
          child: ListView(padding: const EdgeInsets.fromLTRB(16, 8, 16, 8), children: [
            SectionCard(title: 'Taille', hint: 'Une seule taille par pizza', child: Column(children: [
              for (final t in p.tailles)
                OptionTile(
                    title: t.nom, price: prix(t.prix), selected: t.id == taille.id,
                    onTap: () => setState(() => taille = t)),
            ])),
            SectionCard(title: 'Type de pâte', hint: 'Selon la disponibilité', child: Column(children: [
              for (final d in p.pates)
                OptionTile(
                    title: d.nom, price: d.prix == 0 ? 'Inclus' : '+${prix(d.prix)}',
                    selected: d.id == pate.id,
                    onTap: d.disponible ? () => setState(() => pate = d) : null),
            ])),
            SectionCard(title: 'Garnitures', hint: 'Touchez pour ajouter ou retirer',
              child: Wrap(spacing: 8, runSpacing: 4, children: [
                for (final g in widget.garnitures)
                  FilterChip(
                    label: Text(recette.contains(g.id) ? g.nom : '${g.nom} +${prix(g.prix)}'),
                    selected: choisies.contains(g.id),
                    // Une garniture indisponible reste retirable si elle est dans la recette.
                    onSelected: g.disponible || recette.contains(g.id)
                        ? (on) => setState(() => on ? choisies.add(g.id) : choisies.remove(g.id))
                        : null,
                  ),
              ])),
          ]),
        ),
        Container(
          padding: const EdgeInsets.fromLTRB(16, 12, 16, 12),
          decoration: const BoxDecoration(
              color: Colors.white,
              border: Border(top: BorderSide(color: line)),
              borderRadius: BorderRadius.vertical(top: Radius.circular(24))),
          child: SafeArea(
            top: false,
            child: Row(children: [
              Container(
                decoration: BoxDecoration(color: cream, borderRadius: BorderRadius.circular(30)),
                child: Row(children: [
                  IconButton(
                      onPressed: qty > 1 ? () => setState(() => qty--) : null,
                      icon: const Icon(Icons.remove)),
                  Text('$qty', style: const TextStyle(fontWeight: FontWeight.w800)),
                  IconButton(
                      onPressed: qty < 20 ? () => setState(() => qty++) : null,
                      icon: const Icon(Icons.add)),
                ]),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: FilledButton(
                    onPressed: busy ? null : _ajouter,
                    child: busy
                        ? const Text('Validation…')
                        : AnimatedPrice(total, prefix: 'Ajouter · ')),
              ),
            ]),
          ),
        ),
      ]);
}
