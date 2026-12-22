import '../models/json_utils.dart';
import '../models/order.dart';
import 'api.dart';

/// Ajustement d'un ingrédient : ADD (supplément) ou REMOVE (retiré de la recette).
class ToppingChoice {
  final int toppingId;
  final String action; // 'ADD' | 'REMOVE'
  const ToppingChoice(this.toppingId, this.action);

  Map<String, dynamic> toJson() => {'toppingId': toppingId, 'action': action};
}

class CartService {
  static Future<Order> get(int userId) async =>
      Order.fromJson(asMap(await Api.get('/cart/$userId')));

  static Future<Order> add({
    required int userId,
    required int pizzaId,
    required int sizeId,
    required int doughId,
    int quantity = 1,
    List<ToppingChoice> toppings = const [],
  }) async {
    final data = await Api.post('/cart/add', {
      'userId': userId,
      'pizzaId': pizzaId,
      'sizeId': sizeId,
      'doughId': doughId,
      'quantity': quantity,
      'toppings': toppings.map((t) => t.toJson()).toList(),
    });
    return Order.fromJson(asMap(data));
  }

  static Future<Order> updateQuantity(
          int userId, int itemId, int quantity) async =>
      Order.fromJson(asMap(
          await Api.put('/cart/$userId/items/$itemId', {'quantity': quantity})));

  static Future<Order> removeItem(int userId, int itemId) async =>
      Order.fromJson(asMap(await Api.delete('/cart/$userId/items/$itemId')));

  static Future<Order> checkout(
    int userId, {
    required String customerName,
    required String customerPhone,
    String notes = '',
  }) async =>
      Order.fromJson(asMap(await Api.post('/cart/$userId/checkout', {
        'pickupMode': 'RETRAIT_SUR_PLACE',
        'customerName': customerName,
        'customerPhone': customerPhone,
        'notes': notes,
      })));
}
