import 'package:flutter/foundation.dart';
import '../models/user_session.dart';
import '../services/api.dart';
import '../services/auth_service.dart';

class AuthContext extends ChangeNotifier {
  UserSession? user;

  bool get isLoggedIn => user != null;
  int get userId => user?.id ?? 0;

  Future<void> init() async {
    user = await AuthService.restore();
    // Token refusé par le back (expiré, secret changé) : on se déconnecte.
    Api.onUnauthorized = () {
      if (user != null) {
        logout();
      }
    };
    notifyListeners();
  }

  Future<void> login(String email, String password) async {
    user = await AuthService.login(email, password);
    notifyListeners();
  }

  Future<void> register({
    required String nom,
    required String prenom,
    required String email,
    required String telephone,
    required String password,
  }) async {
    user = await AuthService.register(
      nom: nom,
      prenom: prenom,
      email: email,
      telephone: telephone,
      password: password,
    );
    notifyListeners();
  }

  Future<void> logout() async {
    await AuthService.logout();
    user = null;
    notifyListeners();
  }

  /// Après modification du profil : garde la session à jour.
  Future<void> updateUser(UserSession updated) async {
    user = updated;
    await AuthService.saveSession(updated);
    notifyListeners();
  }
}
