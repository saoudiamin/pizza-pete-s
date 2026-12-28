import 'dart:convert';
import 'package:http/http.dart' as http;
import 'package:shared_preferences/shared_preferences.dart';

/// URL du back, définie à UN seul endroit.
///  - Émulateur Android (défaut) : http://10.0.2.2:8080/api
///  - Chrome / Windows : flutter run -d chrome --web-port=5173 --dart-define=API_BASE=http://localhost:8080/api
///  - Téléphone réel : --dart-define=API_BASE=http://IP_DU_PC:8080/api
const String apiBase =
    String.fromEnvironment(
      'API_BASE',
      defaultValue: 'http://127.0.0.1:8080/api',
    );

const String tokenKey = 'pp_token';
const String sessionKey = 'pp_session';

class ApiException implements Exception {
  final int status;

  /// Texte renvoyé par le back, ou clé de traduction ('errServer', 'mnServer:500').
  final String message;

  const ApiException(this.status, this.message);

  @override
  String toString() => message;
}

class Api {
  static String? _token;

  /// Appelé quand le back répond 401 alors qu'un token était envoyé (session expirée).
  static void Function()? onUnauthorized;

  static String? get token => _token;

  static Future<void> loadToken() async {
    final p = await SharedPreferences.getInstance();
    _token = p.getString(tokenKey);
  }

  static Future<void> setToken(String? value) async {
    _token = value;
    final p = await SharedPreferences.getInstance();
    if (value == null) {
      await p.remove(tokenKey);
    } else {
      await p.setString(tokenKey, value);
    }
  }

  static Future<dynamic> request(
    String method,
    String path, {
    Object? body,
  }) async {
    final req = http.Request(method, Uri.parse('$apiBase$path'));
    req.headers['Accept'] = 'application/json';
    if (body != null) {
      req.headers['Content-Type'] = 'application/json';
      req.body = jsonEncode(body);
    }
    final sentToken = _token;
    if (sentToken != null) {
      req.headers['Authorization'] = 'Bearer $sentToken';
    }

    http.Response res;
    try {
      final streamed = await req.send().timeout(const Duration(seconds: 15));
      res = await http.Response.fromStream(streamed);
    } catch (_) {
      throw const ApiException(0, 'errServer');
    }

    dynamic data;
    if (res.bodyBytes.isNotEmpty) {
      try {
        data = jsonDecode(utf8.decode(res.bodyBytes));
      } catch (_) {
        data = null;
      }
    }

    if (res.statusCode >= 200 && res.statusCode < 300) {
      return data;
    }

    if (res.statusCode == 401 &&
        sentToken != null &&
        !path.startsWith('/auth/')) {
      onUnauthorized?.call();
    }

    String msg = 'mnServer:${res.statusCode}';
    if (data is Map && data['message'] is String) {
      msg = data['message'] as String;
    }
    throw ApiException(res.statusCode, msg);
  }

  static Future<dynamic> get(String path) => request('GET', path);
  static Future<dynamic> post(String path, [Object? body]) =>
      request('POST', path, body: body);
  static Future<dynamic> put(String path, [Object? body]) =>
      request('PUT', path, body: body);
  static Future<dynamic> patch(String path, [Object? body]) =>
      request('PATCH', path, body: body);
  static Future<dynamic> delete(String path) => request('DELETE', path);
}
