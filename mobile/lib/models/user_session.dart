class UserSession {
  final int id;
  final String token, role, email, prenom, nom, telephone;
  const UserSession({
    required this.id,
    required this.token,
    required this.role,
    required this.email,
    required this.prenom,
    required this.nom,
    required this.telephone,
  });
  factory UserSession.fromJson(Map<String, dynamic> json) => UserSession(
    id: (json['id'] as num).toInt(),
    token: '${json['token'] ?? ''}',
    role: '${json['role'] ?? ''}',
    email: '${json['email'] ?? ''}',
    prenom: '${json['prenom'] ?? ''}',
    nom: '${json['nom'] ?? ''}',
    telephone: '${json['telephone'] ?? ''}',
  );
}
