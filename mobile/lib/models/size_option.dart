class SizeOption {
  final int id;
  final String name;
  final double coefficient;
  final int? diameterCm;
  const SizeOption({
    required this.id,
    required this.name,
    required this.coefficient,
    this.diameterCm,
  });
  factory SizeOption.fromJson(Map<String, dynamic> j) => SizeOption(
    id: (j['id'] as num).toInt(),
    name: '${j['name'] ?? ''}',
    coefficient: (j['coefficient'] as num).toDouble(),
    diameterCm: (j['diameterCm'] as num?)?.toInt(),
  );
}
