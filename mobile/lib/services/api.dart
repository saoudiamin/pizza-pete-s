import 'dart:convert';

import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

class ApiException implements Exception {
  final String message;
  ApiException(this.message);
  @override
  String toString() => message;
}

const String apiBase = 'http://localhost:8080/api';

class Api {
  static Future<Map<String, String>> _headers({bool json = true}) async {
    final prefs = await SharedPreferences.getInstance();
    final token = prefs.getString('token');
    return {
      if (json) 'Content-Type': 'application/json',
      if (token != null) 'Authorization': 'Bearer $token',
    };
  }

  static Future<dynamic> request(
    String method,
    String path, {
    Object? body,
  }) async {
    final uri = Uri.parse('$apiBase$path');
    final headers = await _headers();
    late http.Response response;
    switch (method) {
      case 'GET':
        response = await http.get(uri, headers: headers);
        break;
      case 'POST':
        response = await http.post(
          uri,
          headers: headers,
          body: body == null ? null : jsonEncode(body),
        );
        break;
      case 'PUT':
        response = await http.put(
          uri,
          headers: headers,
          body: body == null ? null : jsonEncode(body),
        );
        break;
      case 'PATCH':
        response = await http.patch(
          uri,
          headers: headers,
          body: body == null ? null : jsonEncode(body),
        );
        break;
      case 'DELETE':
        response = await http.delete(uri, headers: headers);
        break;
      default:
        throw Exception('Unsupported request');
    }
    if (response.statusCode < 200 || response.statusCode >= 300) {
      String? msg;
      try {
        final d = jsonDecode(utf8.decode(response.bodyBytes));
        if (d is Map && d['message'] is String) msg = d['message'] as String;
      } catch (_) {}
      throw ApiException(msg ?? 'mnServer:${response.statusCode}');
    }
    if (response.body.isEmpty) {
      return null;
    }
    return jsonDecode(response.body);
  }

  static Future<dynamic> get(String path) => request('GET', path);
  static Future<dynamic> post(String path, Object body) =>
      request('POST', path, body: body);
  static Future<dynamic> put(String path, Object body) =>
      request('PUT', path, body: body);
  static Future<dynamic> patch(String path) => request('PATCH', path);
  static Future<dynamic> delete(String path) => request('DELETE', path);
}
