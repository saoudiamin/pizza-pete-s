import 'dart:async';
import 'dart:math';

import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../context/auth_context.dart';
import '../context/lang_context.dart';
import '../services/jackpot_service.dart';
import '../widgets/common.dart';

class JackpotPage extends StatefulWidget {
  const JackpotPage({super.key});
  @override
  State<JackpotPage> createState() => _JackpotPageState();
}

class _JackpotPageState extends State<JackpotPage> {
  static const symbols = [
    '\u{1F355}',
    '\u{1F345}',
    '\u{1F9C0}',
    '\u{1F344}',
    '\u{1FAD2}',
    '\u{1F336}\u{FE0F}',
  ];
  int tokens = 0;
  List<String> reels = ['\u{1F355}', '\u{1F345}', '\u{1F9C0}'];
  bool spinning = false;
  String result = '';
  Future<void> spin() async {
    if (spinning) {
      return;
    }
    setState(() => spinning = true);
    final timers = [900, 1400, 1900].asMap().entries.map(
      (e) => Future.delayed(Duration(milliseconds: e.value), () {
        if (mounted) {
          setState(() {
            reels[e.key] = symbols[Random().nextInt(symbols.length)];
          });
        }
      }),
    );
    try {
      final req = JackpotService.spin();
      await Future.wait(timers);
      final r = Map<String, dynamic>.from(await req);
      setState(() {
        reels = List<String>.from(r['symbols'] ?? reels);
        tokens = (r['tokensLeft'] as num? ?? tokens).toInt();
        result = r['won'] == true
            ? (r['prizePizzaName'] ?? '').toString()
            : '—';
      });
    } catch (_) {
      await Future.wait(timers);
    } finally {
      if (mounted) {
        setState(() => spinning = false);
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final l = context.watch<LangContext>();
    if (!context.watch<AuthContext>().loggedIn) {
      return PageShell(
        title: l.tr('jackpot'),
        child: Center(child: Text(l.tr('ctLoginFirst'))),
      );
    }
    return PageShell(
      title: l.tr('jackpot'),
      child: FutureBuilder(
        future: JackpotService.me(),
        builder: (c, s) {
          if (s.hasError) {
            return Center(child: errorText(context, s.error!));
          }
          if (!s.hasData) {
            return loading();
          }
          final data = Map<String, dynamic>.from(s.data as Map);
          tokens = (data['tokens'] as num? ?? 0).toInt();
          return ListView(
            padding: const EdgeInsets.all(20),
            children: [
              Text(
                '${l.tr('tokens')}: $tokens',
                textAlign: TextAlign.center,
                style: Theme.of(context).textTheme.headlineSmall,
              ),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                children: [
                  for (final x in reels)
                    Container(
                      padding: const EdgeInsets.all(18),
                      decoration: BoxDecoration(
                        border: Border.all(),
                        borderRadius: BorderRadius.circular(12),
                      ),
                      child: Text(x, style: const TextStyle(fontSize: 40)),
                    ),
                ],
              ),
              FilledButton(
                onPressed: spinning ? null : spin,
                child: Text(l.tr('spin')),
              ),
              Text(result, textAlign: TextAlign.center),
              const Divider(),
              for (final h in List<Map<String, dynamic>>.from(
                data['history'] ?? [],
              ))
                ListTile(
                  title: Text((h['symbols'] as List? ?? []).join(' ')),
                  subtitle: Text(
                    '${h['prizePizzaName'] ?? ''} · ${h['playedAt'] ?? ''}',
                  ),
                ),
            ],
          );
        },
      ),
    );
  }
}
