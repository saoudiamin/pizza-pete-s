import 'json_utils.dart';

/// Une partie jouée (historique) ou le résultat d'un tour.
class JackpotPlay {
  final List<String> symbols;
  final bool won;
  final String? prizePizzaName;
  final String? playedAt;

  const JackpotPlay({
    required this.symbols,
    required this.won,
    this.prizePizzaName,
    this.playedAt,
  });

  factory JackpotPlay.fromJson(Map<String, dynamic> j) => JackpotPlay(
        symbols: asStringList(j['symbols']),
        won: asBool(j['won']),
        prizePizzaName: j['prizePizzaName']?.toString(),
        playedAt: j['playedAt']?.toString(),
      );

  DateTime? get date =>
      playedAt == null ? null : DateTime.tryParse(playedAt!)?.toLocal();
}

class JackpotState {
  final int tokens;
  final List<JackpotPlay> history;

  const JackpotState({required this.tokens, required this.history});

  factory JackpotState.fromJson(Map<String, dynamic> j) => JackpotState(
        tokens: asInt(j['tokens']),
        history: asMapList(j['history']).map(JackpotPlay.fromJson).toList(),
      );
}

class SpinResult {
  final List<String> symbols;
  final bool won;
  final String? prizePizzaName;
  final int tokensLeft;

  const SpinResult({
    required this.symbols,
    required this.won,
    required this.prizePizzaName,
    required this.tokensLeft,
  });

  factory SpinResult.fromJson(Map<String, dynamic> j) => SpinResult(
        symbols: asStringList(j['symbols']),
        won: asBool(j['won']),
        prizePizzaName: j['prizePizzaName']?.toString(),
        tokensLeft: asInt(j['tokensLeft']),
      );
}

/// Symboles des rouleaux (mêmes que le web).
const Map<String, String> jackpotEmoji = {
  'PIZZA': '🍕',
  'TOMATO': '🍅',
  'CHEESE': '🧀',
  'MUSHROOM': '🍄',
  'OLIVE': '🫒',
  'PEPPER': '🌶️',
};
