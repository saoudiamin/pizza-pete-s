class CartItem {
  final int id, quantity;
  final String productName;
  final double unitPrice;
  const CartItem({
    required this.id,
    required this.quantity,
    required this.productName,
    required this.unitPrice,
  });
  factory CartItem.fromJson(Map<String, dynamic> j) => CartItem(
    id: (j['id'] as num).toInt(),
    quantity: (j['quantity'] as num? ?? 0).toInt(),
    productName: '${j['productName'] ?? ''}',
    unitPrice: (j['unitPrice'] as num? ?? 0).toDouble(),
  );
}
