import 'json_utils.dart';

/// Profil complet (GET/PUT /api/users/{id}).
class UserProfile {
  final String nom;
  final String prenom;
  final String email;
  final String telephone;
  final String adresse;
  final String ville;
  final String avatarUrl;

  const UserProfile({
    required this.nom,
    required this.prenom,
    required this.email,
    required this.telephone,
    required this.adresse,
    required this.ville,
    required this.avatarUrl,
  });

  factory UserProfile.fromJson(Map<String, dynamic> j) => UserProfile(
        nom: asString(j['nom']),
        prenom: asString(j['prenom']),
        email: asString(j['email']),
        telephone: asString(j['telephone']),
        adresse: asString(j['adresse']),
        ville: asString(j['ville']),
        avatarUrl: asString(j['avatarUrl']),
      );

  Map<String, dynamic> toJson() => {
        'nom': nom,
        'prenom': prenom,
        'email': email,
        'telephone': telephone,
        'adresse': adresse,
        'ville': ville,
        'avatarUrl': avatarUrl,
      };
}
