import 'api.dart';

class OrderService {
  static Future<List<dynamic>> all({String? status}) async =>
      List<dynamic>.from(
        await Api.get('/orders${status == null ? '' : '?status=$status'}'),
      );
  static Future<dynamic> status(String code) => Api.get('/orders/$code/status');
  static Future<dynamic> items(String code) => Api.get('/orders/$code/items');
  static Future<dynamic> favorite(String code) =>
      Api.patch('/orders/$code/favorite');
  static Future<dynamic> reorder(String code) =>
      Api.post('/orders/$code/reorder', {});
  static Future<dynamic> cancel(String code) =>
      Api.patch('/orders/$code/cancel');
}
