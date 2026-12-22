import 'json_utils.dart';

/// Réponse de /api/auth/login et /api/auth/register.
class UserSession {
  final int id;
  final String token;
  final String role;
  final String email;
  final String prenom;
  final String nom;
  final String telephone;

  const UserSession({
    required this.id,
    required this.token,
    required this.role,
    required this.email,
    required this.prenom,
    required this.nom,
    required this.telephone,
  });

  String get fullName => '$prenom $nom'.trim();

  factory UserSession.fromJson(Map<String, dynamic> j) => UserSession(
        id: asInt(j['id']),
        token: asString(j['token']),
        role: asString(j['role'], 'CLIENT'),
        email: asString(j['email']),
        prenom: asString(j['prenom']),
        nom: asString(j['nom']),
        telephone: asString(j['telephone']),
      );

  Map<String, dynamic> toJson() => {
        'id': id,
        'token': token,
        'role': role,
        'email': email,
        'prenom': prenom,
        'nom': nom,
        'telephone': telephone,
      };

  UserSession copyWith({
    String? email,
    String? prenom,
    String? nom,
    String? telephone,
  }) =>
      UserSession(
        id: id,
        token: token,
        role: role,
        email: email ?? this.email,
        prenom: prenom ?? this.prenom,
        nom: nom ?? this.nom,
        telephone: telephone ?? this.telephone,
      );
}
