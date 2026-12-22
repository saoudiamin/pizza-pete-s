import 'json_utils.dart';

class OrderItem {
  final int id;
  final String productName;
  final double unitPrice;
  final int quantity;
  final bool available;

  const OrderItem({
    required this.id,
    required this.productName,
    required this.unitPrice,
    required this.quantity,
    required this.available,
  });

  double get lineTotal => unitPrice * quantity;

  factory OrderItem.fromJson(Map<String, dynamic> j) => OrderItem(
        id: asInt(j['id']),
        productName: asString(j['productName']),
        unitPrice: asDouble(j['unitPrice']),
        quantity: asInt(j['quantity'], 1),
        available: asBool(j['available'], true),
      );
}

/// Commande ou panier (le panier est une commande au statut IN_CART).
class Order {
  final int id;
  final String orderCode;
  final String status;
  final bool favorite;
  final String? updatedAt;
  final double total;
  final List<OrderItem> items;

  const Order({
    required this.id,
    required this.orderCode,
    required this.status,
    required this.favorite,
    required this.updatedAt,
    required this.total,
    required this.items,
  });

  static const Order empty = Order(
    id: 0,
    orderCode: '',
    status: 'IN_CART',
    favorite: false,
    updatedAt: null,
    total: 0,
    items: <OrderItem>[],
  );

  factory Order.fromJson(Map<String, dynamic> j) => Order(
        id: asInt(j['id']),
        orderCode: asString(j['orderCode']),
        status: asString(j['status']),
        favorite: asBool(j['favorite']),
        updatedAt: j['updatedAt']?.toString(),
        total: asDouble(j['total']),
        items: asMapList(j['items']).map(OrderItem.fromJson).toList(),
      );

  /// Nombre d'articles (pastille sur l'onglet Panier).
  int get itemCount => items.fold(0, (sum, i) => sum + i.quantity);

  /// Total calculé sur les articles disponibles uniquement.
  double get availableTotal => items
      .where((i) => i.available)
      .fold(0.0, (sum, i) => sum + i.lineTotal);

  DateTime? get date =>
      updatedAt == null ? null : DateTime.tryParse(updatedAt!)?.toLocal();
}
