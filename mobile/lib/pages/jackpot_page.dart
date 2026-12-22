import 'dart:async';
import 'dart:math';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../context/auth_context.dart';
import '../context/cart_context.dart';
import '../context/lang_context.dart';
import '../models/jackpot.dart';
import '../navigation.dart';
import '../services/jackpot_service.dart';
import '../theme/app_theme.dart';
import '../widgets/common.dart';

/// Les rouleaux s'arrêtent l'un après l'autre (mêmes délais que le web).
const List<int> _stopAtMs = [900, 1400, 1900];

class JackpotPage extends StatefulWidget {
  final Navigate go;
  const JackpotPage({super.key, required this.go});

  @override
  State<JackpotPage> createState() => _JackpotPageState();
}

class _JackpotPageState extends State<JackpotPage> {
  final _rng = Random();
  final List<String> _symbols = jackpotEmoji.keys.toList();

  int _tokens = 0;
  List<JackpotPlay> _history = [];
  List<String> _reels = ['PIZZA', 'PIZZA', 'PIZZA'];
  List<bool> _spinning = [false, false, false];
  SpinResult? _result;
  String? _error;
  bool _loading = true;

  Timer? _ticker;
  final List<Timer> _timers = [];

  bool get _busy => _spinning.any((s) => s);

  @override
  void initState() {
    super.initState();
    _refresh();
  }

  @override
  void dispose() {
    _clearTimers();
    super.dispose();
  }

  void _clearTimers() {
    _ticker?.cancel();
    _ticker = null;
    for (final t in _timers) {
      t.cancel();
    }
    _timers.clear();
  }

  Future<void> _refresh() async {
    final lang = context.read<LangContext>();
    final auth = context.read<AuthContext>();
    if (!auth.isLoggedIn) {
      setState(() => _loading = false);
      return;
    }
    try {
      final state = await JackpotService.me();
      if (!mounted) return;
      setState(() {
        _tokens = state.tokens;
        _history = state.history;
      });
    } catch (e) {
      if (mounted) setState(() => _error = lang.err(e));
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  String _randomSymbol() => _symbols[_rng.nextInt(_symbols.length)];

  Future<void> _play() async {
    if (_busy || _tokens < 1) return;
    final lang = context.read<LangContext>();
    final cart = context.read<CartContext>();

    setState(() {
      _error = null;
      _result = null;
      _spinning = [true, true, true];
    });

    // Les rouleaux tournent pendant que le serveur décide du résultat.
    _ticker = Timer.periodic(const Duration(milliseconds: 90), (_) {
      if (!mounted) return;
      setState(() {
        _reels = [
          for (var i = 0; i < 3; i++) _spinning[i] ? _randomSymbol() : _reels[i],
        ];
      });
    });

    SpinResult outcome;
    try {
      outcome = await JackpotService.spin();
    } catch (e) {
      _clearTimers();
      if (!mounted) return;
      setState(() {
        _spinning = [false, false, false];
        _error = lang.err(e);
      });
      return;
    }
    if (!mounted) return;

    final symbols = outcome.symbols.length >= 3
        ? outcome.symbols
        : <String>['PIZZA', 'PIZZA', 'PIZZA'];

    for (var i = 0; i < 3; i++) {
      _timers.add(Timer(Duration(milliseconds: _stopAtMs[i]), () {
        if (!mounted) return;
        setState(() {
          _spinning = [
            for (var j = 0; j < 3; j++) j == i ? false : _spinning[j],
          ];
          _reels = [
            for (var j = 0; j < 3; j++) j == i ? symbols[i] : _reels[j],
          ];
        });
        if (i == 2) {
          _ticker?.cancel();
          setState(() {
            _tokens = outcome.tokensLeft;
            _result = outcome;
          });
          _refresh();
          if (outcome.won) cart.refresh();
        }
      }));
    }
  }

  @override
  Widget build(BuildContext context) {
    final lang = context.watch<LangContext>();
    final auth = context.watch<AuthContext>();
    final p = Pal.of(context);

    if (!auth.isLoggedIn) {
      return ListView(
        padding: const EdgeInsets.all(16),
        children: [
          PageHeader(
            eyebrow: lang.tr('jpEyebrow'),
            title: lang.tr('jpGuestTitle'),
            subtitle: lang.tr('jpGuestText'),
          ),
          FilledButton(
            onPressed: () => widget.go(AppPage.login),
            child: Text(lang.tr('login').toUpperCase()),
          ),
        ],
      );
    }

    if (_loading) return const LoadingView();

    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 20, 16, 24),
      children: [
        PageHeader(
          eyebrow: lang.tr('jpEyebrow'),
          title: lang.tr('jpTitle'),
          subtitle: lang.tr('jpIntro'),
        ),
        if (_error != null) NoticeBanner(ok: false, text: _error!),
        _machine(lang, p),
        const SizedBox(height: 14),
        _resultBox(lang, p),
        PpCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              SectionTitle(lang.tr('jpRulesTitle')),
              Text('• ${lang.tr('jpRule1')}',
                  style: TextStyle(color: p.muted, height: 1.45)),
              const SizedBox(height: 6),
              Text('• ${lang.tr('jpRule2')}',
                  style: TextStyle(color: p.muted, height: 1.45)),
            ],
          ),
        ),
        const SizedBox(height: 14),
        if (_history.isNotEmpty)
          PpCard(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                SectionTitle(lang.tr('jpHistoryTitle')),
                for (final play in _history) _historyRow(lang, play, p),
              ],
            ),
          ),
      ],
    );
  }

  Widget _machine(LangContext lang, Pal p) {
    return PpCard(
      padding: const EdgeInsets.all(20),
      child: Column(
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              for (var i = 0; i < 3; i++)
                Container(
                  width: 86,
                  height: 96,
                  margin: const EdgeInsets.symmetric(horizontal: 6),
                  alignment: Alignment.center,
                  decoration: BoxDecoration(
                    color: p.accentSoft,
                    borderRadius: BorderRadius.circular(18),
                    border: Border.all(
                      color: _spinning[i] ? p.accent : p.border,
                      width: _spinning[i] ? 2.2 : 1.2,
                    ),
                  ),
                  child: Text(jackpotEmoji[_reels[i]] ?? '🍕',
                      style: const TextStyle(fontSize: 44)),
                ),
            ],
          ),
          const SizedBox(height: 16),
          Text.rich(
            TextSpan(
              children: [
                TextSpan(
                  text: '$_tokens',
                  style: const TextStyle(fontWeight: FontWeight.w900),
                ),
                TextSpan(
                    text: ' ${_tokens > 1 ? lang.tr('jpTokens') : lang.tr('jpToken')}'),
              ],
            ),
            style: TextStyle(color: p.ink, fontSize: 20),
          ),
          const SizedBox(height: 14),
          SizedBox(
            width: double.infinity,
            child: FilledButton(
              onPressed: (_busy || _tokens < 1) ? null : _play,
              child: Text(
                  (_busy ? lang.tr('jpSpinning') : lang.tr('jpSpin')).toUpperCase()),
            ),
          ),
          if (_tokens < 1 && !_busy) ...[
            const SizedBox(height: 10),
            Text(lang.tr('jpNoToken'),
                textAlign: TextAlign.center,
                style: TextStyle(color: p.muted, fontSize: 13)),
          ],
        ],
      ),
    );
  }

  Widget _resultBox(LangContext lang, Pal p) {
    final r = _result;
    if (r == null || _busy) return const SizedBox.shrink();
    if (r.won) {
      return Padding(
        padding: const EdgeInsets.only(bottom: 14),
        child: NoticeBanner(
          ok: true,
          text: lang.tr('jpWin', {'pizza': lang.nm(r.prizePizzaName ?? '')}),
          actionLabel: lang.tr('jpSeeCart'),
          onAction: () => widget.go(AppPage.cart),
        ),
      );
    }
    return Padding(
      padding: const EdgeInsets.only(bottom: 14),
      child: NoticeBanner(ok: false, text: lang.tr('jpLose')),
    );
  }

  Widget _historyRow(LangContext lang, JackpotPlay play, Pal p) {
    final date = play.date;
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 6),
      child: Row(
        children: [
          Text(
            play.symbols.map((s) => jackpotEmoji[s] ?? '❔').join(' '),
            style: const TextStyle(fontSize: 22),
          ),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  play.won
                      ? lang.tr('jpWon',
                          {'pizza': lang.nm(play.prizePizzaName ?? '')})
                      : lang.tr('jpLost'),
                  style: TextStyle(
                    color: play.won ? p.ok : p.muted,
                    fontWeight: FontWeight.w700,
                    fontSize: 14,
                  ),
                ),
                if (date != null)
                  Text(formatDate(date),
                      style: TextStyle(color: p.muted, fontSize: 11)),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
