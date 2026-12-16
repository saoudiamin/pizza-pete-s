import 'api.dart';

class PizzaService {
  static Future<List<Map<String, dynamic>>> all() async =>
      List<Map<String, dynamic>>.from(await Api.get('/pizzas'));
  static Future<Map<String, dynamic>> details(int id) async =>
      Map<String, dynamic>.from(await Api.get('/pizzas/$id'));
  static Future<List<Map<String, dynamic>>> sizes() async =>
      List<Map<String, dynamic>>.from(await Api.get('/sizes'));
  static Future<List<Map<String, dynamic>>> doughs() async =>
      List<Map<String, dynamic>>.from(await Api.get('/doughs'));
  static Future<List<Map<String, dynamic>>> toppings() async =>
      List<Map<String, dynamic>>.from(await Api.get('/toppings'));
}
