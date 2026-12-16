import 'api.dart';

class AuthService {
  static Future<Map<String, dynamic>> login(
    String email,
    String password,
  ) async => Map<String, dynamic>.from(
    await Api.post('/auth/login', {'email': email, 'password': password}),
  );
  static Future<dynamic> register(Map<String, dynamic> data) =>
      Api.post('/auth/register', data);
}
