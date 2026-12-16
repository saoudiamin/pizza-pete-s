class Pizza {
  final int id;
  final String name, description, imageUrl;
  final double basePrice;
  final bool available;
  final List<Map<String, dynamic>> defaultToppings,
      sizes,
      doughs,
      availableToppings;
  Pizza.fromJson(Map<String, dynamic> j)
    : id = (j['id'] as num).toInt(),
      name = '${j['name'] ?? ''}',
      description = '${j['description'] ?? ''}',
      imageUrl = '${j['imageUrl'] ?? ''}',
      basePrice = (j['basePrice'] as num? ?? 0).toDouble(),
      available = j['available'] == true,
      defaultToppings = List<Map<String, dynamic>>.from(
        j['defaultToppings'] ?? [],
      ),
      sizes = List<Map<String, dynamic>>.from(j['sizes'] ?? []),
      doughs = List<Map<String, dynamic>>.from(j['doughs'] ?? []),
      availableToppings = List<Map<String, dynamic>>.from(
        j['availableToppings'] ?? [],
      );
}
