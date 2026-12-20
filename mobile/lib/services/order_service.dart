import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';
import '../config/api_config.dart';

class OrderService {
  Future<String?> _getToken() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getString('jwt_token');
  }

  Future getOrderStatus(String orderCode) async {
    final token = await _getToken();
    final response = await http.get(
      Uri.parse('${ApiConfig.baseUrl}/api/orders/$orderCode/status'),
      headers: {
        'Content-Type': 'application/json',
        if (token != null && token.isNotEmpty) 'Authorization': 'Bearer $token',
      },
    );

    if (response.statusCode == 401) throw AuthExpiredException();
    if (response.statusCode == 404) throw OrderNotFoundException();
    if (response.statusCode != 200) {
      throw Exception('Erreur serveur (${response.statusCode})');
    }

    return jsonDecode(response.body) as Map;
  }

  Future<List> getOrderHistory() async {
    final token = await _getToken();
    final response = await http.get(
      Uri.parse('${ApiConfig.baseUrl}/api/orders/history'),
      headers: {
        'Content-Type': 'application/json',
        if (token != null && token.isNotEmpty) 'Authorization': 'Bearer $token',
      },
    );

    if (response.statusCode == 401) throw AuthExpiredException();
    if (response.statusCode != 200) {
      throw Exception("Impossible de charger l'historique");
    }

    return jsonDecode(response.body) as List;
  }

  Future<void> reorder(int orderId) async {
    final token = await _getToken();
    final response = await http.post(
      Uri.parse('${ApiConfig.baseUrl}/api/orders/$orderId/reorder'),
      headers: {
        'Content-Type': 'application/json',
        if (token != null && token.isNotEmpty) 'Authorization': 'Bearer $token',
      },
    );

    if (response.statusCode == 401) throw AuthExpiredException();
    if (response.statusCode < 200 || response.statusCode >= 300) {
      throw Exception('Echec lors de la recommandation');
    }
  }
}

class AuthExpiredException implements Exception {}
class OrderNotFoundException implements Exception {}
