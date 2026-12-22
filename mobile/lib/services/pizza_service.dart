import '../models/json_utils.dart';
import '../models/pizza.dart';
import 'api.dart';

class PizzaService {
  /// Pizzas proposées (seulement celles disponibles).
  static Future<List<Pizza>> list() async {
    final data = await Api.get('/pizzas');
    return asMapList(data)
        .map(Pizza.fromJson)
        .where((p) => p.available)
        .toList();
  }

  static Future<PizzaDetails> details(int id) async {
    final data = await Api.get('/pizzas/$id');
    return PizzaDetails.fromJson(asMap(data));
  }

  static Future<List<Topping>> toppings() async {
    final data = await Api.get('/toppings');
    return asMapList(data).map(Topping.fromJson).toList();
  }
}
