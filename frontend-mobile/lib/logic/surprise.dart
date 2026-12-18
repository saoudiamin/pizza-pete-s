import 'dart:math';
import '../models/pizza.dart';

/// Composition aléatoire (équivalent de utils/surprise.js).
class Surprise {
  const Surprise({required this.pizzaId, this.tailleId, this.pateId, this.ajouts = const {}});
  final int pizzaId;
  final int? tailleId, pateId;
  final Set<int> ajouts; // garnitures ajoutées hors recette
}

/// [details] = pizza avec ses tailles/pâtes (GET /pizzas/{id}).
Surprise pickSurprise(Pizza details, List<Option> garnitures, {Random? rng, int maxExtras = 3}) {
  final r = rng ?? Random();
  final recette = details.garnitures.map((g) => g.id).toSet();
  final pool = garnitures.where((g) => g.disponible && !recette.contains(g.id)).toList()..shuffle(r);
  final pates = details.pates.where((p) => p.disponible).toList();
  return Surprise(
    pizzaId: details.id,
    tailleId: details.tailles.isEmpty ? null : details.tailles[r.nextInt(details.tailles.length)].id,
    pateId: pates.isEmpty ? null : pates[r.nextInt(pates.length)].id,
    ajouts: pool.take(r.nextInt(min(pool.length, maxExtras) + 1)).map((g) => g.id).toSet(),
  );
}
