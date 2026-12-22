import '../models/jackpot.dart';
import '../models/json_utils.dart';
import 'api.dart';

class JackpotService {
  static Future<JackpotState> me() async =>
      JackpotState.fromJson(asMap(await Api.get('/jackpot/me')));

  /// Le résultat est décidé uniquement par le serveur.
  static Future<SpinResult> spin() async =>
      SpinResult.fromJson(asMap(await Api.post('/jackpot/spin', {})));
}
