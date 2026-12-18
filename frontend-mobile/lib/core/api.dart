import 'dart:convert';
import 'package:http/http.dart' as http;
import '../models/pizza.dart';

/// 10.0.2.2 = la machine hôte vue depuis l'émulateur Android.
const apiUrl = String.fromEnvironment('API_URL', defaultValue: 'http://10.0.2.2:8081/api');

class Api {
  static Future<dynamic> _send(Future<http.Response> Function() call) async {
    final http.Response res;
    try {
      res = await call().timeout(const Duration(seconds: 10));
    } catch (_) {
      throw 'Serveur injoignable. Vérifiez que Spring Boot est lancé.';
    }
    final body = utf8.decode(res.bodyBytes);
    if (res.statusCode == 200) return jsonDecode(body);
    if (res.statusCode == 400) throw jsonDecode(body)['message'] ?? 'Requête invalide.';
    throw 'Erreur serveur (${res.statusCode}).';
  }

  static Future<dynamic> _get(String path) => _send(() => http.get(Uri.parse('$apiUrl$path')));

  static Future<List<Pizza>> menu() async =>
      [for (final j in await _get('/pizzas')) Pizza.fromJson(j)];
  static Future<Pizza> pizza(int id) async => Pizza.fromJson(await _get('/pizzas/$id'));
  static Future<List<Option>> garnitures() async =>
      [for (final j in await _get('/garnitures')) Option.fromJson(j)];
  static Future<Map<String, dynamic>> valider(Map<String, dynamic> payload) async =>
      await _send(() => http.post(Uri.parse('$apiUrl/compositions/valider'),
          headers: {'Content-Type': 'application/json'}, body: jsonEncode(payload)));
}
