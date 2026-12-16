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
    id: (j['id'] as num).toInt(),
    name: '${j['name'] ?? ''}',
    price: (j['price'] as num? ?? 0).toDouble(),
    available: j['available'] == true,
  );
}
