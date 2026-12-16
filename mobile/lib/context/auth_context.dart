import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';

class AuthContext extends ChangeNotifier {
  Map<String, dynamic>? user;
  String? token;
  bool get loggedIn => user != null && token != null;
  AuthContext() {
    _load();
  }
  Future<void> _load() async {
    final p = await SharedPreferences.getInstance();
    token = p.getString('token');
    final id = p.getString('user.id');
    if (token != null && id != null) {
      user = {
        'id': int.tryParse(id),
        'prenom': p.getString('user.prenom') ?? '',
        'nom': p.getString('user.nom') ?? '',
        'email': p.getString('user.email') ?? '',
        'telephone': p.getString('user.telephone') ?? '',
      };
    }
    notifyListeners();
  }

  Future<void> login(Map<String, dynamic> data) async {
    final p = await SharedPreferences.getInstance();
    token = data['token'] as String?;
    user = data;
    await p.setString('token', token ?? '');
    for (final key in ['id', 'prenom', 'nom', 'email', 'telephone']) {
      await p.setString('user.$key', '${data[key] ?? ''}');
    }
    notifyListeners();
  }

  Future<void> logout() async {
    final p = await SharedPreferences.getInstance();
    await p.clear();
    token = null;
    user = null;
    notifyListeners();
  }
}
