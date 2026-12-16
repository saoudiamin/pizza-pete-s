class JackpotState {
  final int tokens;
  final List<Map<String, dynamic>> history;
  const JackpotState({required this.tokens, required this.history});
  factory JackpotState.fromJson(Map<String, dynamic> j) => JackpotState(
    tokens: (j['tokens'] as num? ?? 0).toInt(),
    history: List<Map<String, dynamic>>.from(j['history'] ?? []),
  );
}
