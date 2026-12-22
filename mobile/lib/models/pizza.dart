import 'json_utils.dart';

class Topping {
  final int id;
  final String name;
  final double price;
  final bool available;

  const Topping({
    required this.id,
    required this.name,
    required this.price,
    required this.available,
  });

  factory Topping.fromJson(Map<String, dynamic> j) => Topping(
        id: asInt(j['id']),
        name: asString(j['name']),
        price: asDouble(j['price']),
        available: asBool(j['available'], true),
      );
}

class PizzaSize {
  final int id;
  final String name;
  final double coefficient;
  final int? diameterCm;

  const PizzaSize({
    required this.id,
    required this.name,
    required this.coefficient,
    this.diameterCm,
  });

  factory PizzaSize.fromJson(Map<String, dynamic> j) => PizzaSize(
        id: asInt(j['id']),
        name: asString(j['name']),
        coefficient: asDouble(j['coefficient'], 1),
        diameterCm: j['diameterCm'] == null ? null : asInt(j['diameterCm']),
      );
}

class Dough {
  final int id;
  final String name;
  final String description;
  final double supplement;
  final bool available;

  const Dough({
    required this.id,
    required this.name,
    required this.description,
    required this.supplement,
    required this.available,
  });

  factory Dough.fromJson(Map<String, dynamic> j) => Dough(
        id: asInt(j['id']),
        name: asString(j['name']),
        description: asString(j['description']),
        supplement: asDouble(j['supplement']),
        available: asBool(j['available'], true),
      );
}

/// Pizza de la liste (GET /api/pizzas).
class Pizza {
  final int id;
  final String name;
  final String description;
  final double basePrice;
  final String imageUrl;
  final bool available;

  const Pizza({
    required this.id,
    required this.name,
    required this.description,
    required this.basePrice,
    required this.imageUrl,
    required this.available,
  });

  factory Pizza.fromJson(Map<String, dynamic> j) => Pizza(
        id: asInt(j['id']),
        name: asString(j['name']),
        description: asString(j['description']),
        basePrice: asDouble(j['basePrice']),
        imageUrl: asString(j['imageUrl']),
        available: asBool(j['available'], true),
      );
}

/// Détails d'une pizza (GET /api/pizzas/{id}).
class PizzaDetails extends Pizza {
  final List<Topping> defaultToppings;
  final List<PizzaSize> sizes;
  final List<Dough> doughs;
  final List<Topping> availableToppings;

  const PizzaDetails({
    required super.id,
    required super.name,
    required super.description,
    required super.basePrice,
    required super.imageUrl,
    required super.available,
    required this.defaultToppings,
    required this.sizes,
    required this.doughs,
    required this.availableToppings,
  });

  factory PizzaDetails.fromJson(Map<String, dynamic> j) => PizzaDetails(
        id: asInt(j['id']),
        name: asString(j['name']),
        description: asString(j['description']),
        basePrice: asDouble(j['basePrice']),
        imageUrl: asString(j['imageUrl']),
        available: asBool(j['available'], true),
        defaultToppings:
            asMapList(j['defaultToppings']).map(Topping.fromJson).toList(),
        sizes: asMapList(j['sizes']).map(PizzaSize.fromJson).toList(),
        doughs: asMapList(j['doughs']).map(Dough.fromJson).toList(),
        availableToppings:
            asMapList(j['availableToppings']).map(Topping.fromJson).toList(),
      );

  /// Taille par défaut : celle dont le nom contient « moyenne », sinon la première.
  PizzaSize? get defaultSize {
    if (sizes.isEmpty) return null;
    for (final s in sizes) {
      if (s.name.toLowerCase().contains('moyenne')) return s;
    }
    return sizes.first;
  }

  /// Pâte par défaut : la première.
  Dough? get defaultDough => doughs.isEmpty ? null : doughs.first;
}
