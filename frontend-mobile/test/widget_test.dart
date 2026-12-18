import 'dart:math';
import 'package:flutter_test/flutter_test.dart';
import 'package:pizzapetes_mobile/logic/surprise.dart';
import 'package:pizzapetes_mobile/models/pizza.dart';

Map<String, dynamic> opt(int id, String nom, [bool dispo = true]) =>
    {'id': id, 'nom': nom, 'prix': 1.0, 'disponible': dispo};

void main() {
  final pizza = Pizza.fromJson({
    'id': 1, 'nom': 'Margherita', 'prixBase': 10.0, 'imageUrl': '/images/m.svg',
    'garnitures': [opt(1, 'Fromage')],
    'tailles': [opt(10, 'Moyenne')],
    'pates': [opt(20, 'Classique'), opt(21, 'Sans gluten', false)],
  });
  final garnitures = [opt(1, 'Fromage'), opt(2, 'Olives'), opt(3, 'Bacon'), opt(4, 'Oignon', false)]
      .map(Option.fromJson)
      .toList();

  test('la surprise respecte les disponibilités et la limite', () {
    for (var i = 0; i < 50; i++) {
      final s = pickSurprise(pizza, garnitures, rng: Random(i));
      expect(s.pateId, 20); // la pâte indisponible n'est jamais choisie
      expect(s.ajouts.length, lessThanOrEqualTo(3));
      expect(s.ajouts, isNot(contains(1))); // déjà dans la recette
      expect(s.ajouts, isNot(contains(4))); // garniture indisponible
    }
  });
}