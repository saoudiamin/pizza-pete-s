import 'api.dart';

class JackpotService {
  static Future<dynamic> me() => Api.get('/jackpot/me');
  static Future<dynamic> spin() => Api.post('/jackpot/spin', {});
}
