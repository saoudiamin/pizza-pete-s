class Dough {
  final int id;
  final String name, description;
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
    id: (j['id'] as num).toInt(),
    name: '${j['name'] ?? ''}',
    description: '${j['description'] ?? ''}',
    supplement: (j['supplement'] as num? ?? 0).toDouble(),
    available: j['available'] == true,
  );
}
