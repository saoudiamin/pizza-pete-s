import 'dart:convert';
import 'package:http/http.dart' as http;

class ApiService {
  static const String baseUrl = 'http://localhost:8080/api';
  static const int demoUserId = 1;

  static Future<List<dynamic>> getPizzas() async {
    final res = await http.get(Uri.parse('$baseUrl/pizzas'));
    if (res.statusCode == 200) {
      final data = jsonDecode(res.body);
      if (data is List) return data;
      return [];
    }
    throw Exception('Erreur chargement pizzas (${res.statusCode})');
  }

  static Future<void> addToCart(Map<String, dynamic> payload) async {
    final res = await http.post(
      Uri.parse('$baseUrl/cart/add'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode(payload),
    );
    if (res.statusCode != 200 && res.statusCode != 201) {
      throw Exception('Erreur ajout panier (${res.statusCode}) : ${res.body}');
    }
  }

  static Future<List<dynamic>> getCart() async {
    final res = await http.get(Uri.parse('$baseUrl/cart/$demoUserId'));
    if (res.statusCode == 200) {
      final data = jsonDecode(res.body);
      if (data is List) return data;
      if (data is Map<String, dynamic> && data['lignes'] is List) {
        return List<dynamic>.from(data['lignes']);
      }
      return [];
    }
    throw Exception('Erreur chargement panier (${res.statusCode})');
  }

  static Future<void> removeFromCart(int ligneId) async {
    final res = await http.delete(
      Uri.parse('$baseUrl/cart/$demoUserId/items/$ligneId'),
    );
    if (res.statusCode != 200 && res.statusCode != 204) {
      throw Exception('Erreur suppression (${res.statusCode})');
    }
  }

  static Future<void> checkout({
    required String fullName,
    required String phone,
  }) async {
    final res = await http.post(
      Uri.parse('$baseUrl/cart/$demoUserId/checkout'),
      headers: {'Content-Type': 'application/json'},
      body: jsonEncode({
        'nomClient': fullName,
        'telephoneClient': phone,
      }),
    );
    if (res.statusCode != 200 && res.statusCode != 201) {
      throw Exception('Erreur validation commande (${res.statusCode})');
    }
  }
}