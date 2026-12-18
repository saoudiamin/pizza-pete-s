import 'package:flutter/material.dart';
import '../core/api.dart';
import '../core/theme.dart';
import '../models/pizza.dart';
import '../widgets/animations.dart';
import '../widgets/common.dart';
import '../widgets/expand_route.dart';
import 'composer_screen.dart';
import 'details_screen.dart';

class MenuScreen extends StatelessWidget {
  const MenuScreen({super.key});
  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: AppBar(title: const Text('Pizza Pete’s'), actions: const [CartBadge()]),
        floatingActionButton: FloatingActionButton.extended(
          backgroundColor: red,
          foregroundColor: Colors.white,
          icon: const Icon(Icons.auto_awesome),
          label: const Text('Composer'),
          onPressed: () => Navigator.push(
              context, MaterialPageRoute(builder: (_) => const ComposerScreen())),
        ),
        body: AsyncView(
          load: Api.menu,
          builder: (pizzas) => pizzas.isEmpty
              ? const Center(child: Text('Aucune pizza disponible pour le moment.'))
              : ListView.separated(
                  padding: const EdgeInsets.fromLTRB(16, 0, 16, 90),
                  itemCount: pizzas.length + 1,
                  separatorBuilder: (_, __) => const SizedBox(height: 12),
                  itemBuilder: (_, i) => i == 0
                      ? const _Header()
                      : FadeSlideIn(index: i, child: _PizzaCard(pizzas[i - 1])),
                ),
        ),
      );
}

class _Header extends StatelessWidget {
  const _Header();
  @override
  Widget build(BuildContext context) => const Padding(
        padding: EdgeInsets.only(top: 4, bottom: 4),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text('Qu’est-ce qui vous ferait plaisir ?',
              style: TextStyle(fontSize: 24, fontWeight: FontWeight.w800)),
          Text('Choisissez une pizza ou composez la vôtre.', style: TextStyle(color: muted)),
        ]),
      );
}

class _PizzaCard extends StatelessWidget {
  const _PizzaCard(this.p);
  final Pizza p;
  @override
  Widget build(BuildContext context) => Material(
        color: Colors.white,
        shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(20), side: const BorderSide(color: line)),
        child: InkWell(
          borderRadius: BorderRadius.circular(20),
          onTap: () => Navigator.push(
              context, expandRoute(from: context, builder: (_) => DetailsScreen(id: p.id))),
          child: Padding(
            padding: const EdgeInsets.all(12),
            child: Row(children: [
              PizzaThumb(p.image, size: 84),
              const SizedBox(width: 14),
              Expanded(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Text(p.nom, style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w800)),
                  const SizedBox(height: 2),
                  Text(p.description,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: const TextStyle(color: muted)),
                  const SizedBox(height: 6),
                  Text('À partir de ${prix(p.prixBase)}',
                      style: const TextStyle(color: red, fontWeight: FontWeight.w700)),
                ]),
              ),
              const Icon(Icons.chevron_right, color: muted),
            ]),
          ),
        ),
      );
}
