/// Taille, pâte ou garniture : un choix avec un prix.
class Option {
  Option.fromJson(Map<String, dynamic> j)
      : id = j['id'],
        nom = j['nom'],
        prix = ((j['prix'] ?? j['supplement']) as num).toDouble(),
        disponible = j['disponible'] ?? true;
  final int id;
  final String nom;
  final double prix;
  final bool disponible;
}

class Pizza {
  Pizza.fromJson(Map<String, dynamic> j)
      : id = j['id'],
        nom = j['nom'],
        description = j['description'] ?? '',
        prixBase = (j['prixBase'] as num).toDouble(),
        image = 'assets${j['imageUrl']}',
        garnitures = _options(j['garnitures']),
        tailles = _options(j['tailles']),
        pates = _options(j['pates']);

  static List<Option> _options(List? l) => [for (final j in l ?? []) Option.fromJson(j)];

  final int id;
  final String nom, description, image;
  final double prixBase;
  final List<Option> garnitures, tailles, pates; // remplies par /pizzas/{id}
}
