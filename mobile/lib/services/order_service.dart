import '../models/json_utils.dart';
import '../models/order.dart';
import 'api.dart';

class OrderService {
  static Future<List<Order>> list() async =>
      asMapList(await Api.get('/orders')).map(Order.fromJson).toList();

  /// Renvoie la commande mise à jour (favori inversé).
  static Future<Order> toggleFavorite(String code) async => Order.fromJson(
      asMap(await Api.patch('/orders/${Uri.encodeComponent(code)}/favorite')));

  /// Remet les articles de l'ancienne commande dans le panier.
  static Future<void> reorder(String code) async {
    await Api.post('/orders/${Uri.encodeComponent(code)}/reorder', {});
  }

  /// Statut actuel (GET /orders/{code}/status).
  static Future<String> status(String code) async {
    final data = asMap(
        await Api.get('/orders/${Uri.encodeComponent(code)}/status'));
    return asString(data['status']);
  }
}
