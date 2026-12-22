import 'dart:convert';
import 'package:shared_preferences/shared_preferences.dart';
import '../models/json_utils.dart';
import '../models/user_session.dart';
import 'api.dart';

class AuthService {
  static Future<UserSession> login(String email, String password) async {
    final data = await Api.post('/auth/login', {
      'email': email.trim(),
      'password': password,
    });
    return _save(data);
  }

  static Future<UserSession> register({
    required String nom,
    required String prenom,
    required String email,
    required String telephone,
    required String password,
  }) async {
    final data = await Api.post('/auth/register', {
      'nom': nom.trim(),
      'prenom': prenom.trim(),
      'email': email.trim(),
      'telephone': telephone.trim(),
      'password': password,
    });
    return _save(data);
  }

  static Future<UserSession> _save(dynamic data) async {
    final session = UserSession.fromJson(asMap(data));
    await Api.setToken(session.token);
    await saveSession(session);
    return session;
  }

  static Future<void> saveSession(UserSession s) async {
    final p = await SharedPreferences.getInstance();
    await p.setString(sessionKey, jsonEncode(s.toJson()));
  }

  /// Relit la session enregistrée (null si absente ou illisible).
  static Future<UserSession?> restore() async {
    await Api.loadToken();
    final p = await SharedPreferences.getInstance();
    final raw = p.getString(sessionKey);
    if (raw == null || Api.token == null) return null;
    try {
      return UserSession.fromJson(asMap(jsonDecode(raw)));
    } catch (_) {
      return null;
    }
  }

  static Future<void> logout() async {
    await Api.setToken(null);
    final p = await SharedPreferences.getInstance();
    await p.remove(sessionKey);
  }
}
