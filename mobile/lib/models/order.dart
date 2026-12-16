class OrderModel {
  final int id;
  final String code, status;
  final bool favorite;
  final double total;
  final List<Map<String, dynamic>> items;
  OrderModel.fromJson(Map<String, dynamic> j)
    : id = (j['id'] as num? ?? 0).toInt(),
      code = '${j['orderCode'] ?? ''}',
      status = '${j['status'] ?? ''}',
      favorite = j['favorite'] == true,
      total = (j['total'] as num? ?? 0).toDouble(),
      items = List<Map<String, dynamic>>.from(j['items'] ?? []);
}
