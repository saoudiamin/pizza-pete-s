import '../models/json_utils.dart';
import '../models/profile.dart';
import 'api.dart';

class UserService {
  static Future<UserProfile> get(int id) async =>
      UserProfile.fromJson(asMap(await Api.get('/users/$id')));

  static Future<UserProfile> update(int id, UserProfile profile) async =>
      UserProfile.fromJson(asMap(await Api.put('/users/$id', profile.toJson())));
}
