import 'api.dart';

class CartService {
  static Future<dynamic> get(int id) => Api.get('/cart/$id');
  static Future<dynamic> add(Map<String, dynamic> body) =>
      Api.post('/cart/add', body);
  static Future<dynamic> update(int uid, int iid, int quantity) =>
      Api.put('/cart/$uid/items/$iid', {'quantity': quantity});
  static Future<dynamic> remove(int uid, int iid) =>
      Api.delete('/cart/$uid/items/$iid');
  static Future<dynamic> checkout(int id, Map<String, dynamic> body) =>
      Api.post('/cart/$id/checkout', body);
}
