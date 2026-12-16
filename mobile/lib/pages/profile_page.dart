import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../context/auth_context.dart';
import '../context/lang_context.dart';
import '../services/api.dart';
import '../widgets/common.dart';

class ProfilePage extends StatefulWidget {
  const ProfilePage({super.key});
  @override
  State<ProfilePage> createState() => _ProfilePageState();
}

class _ProfilePageState extends State<ProfilePage> {
  final c = List.generate(7, (_) => TextEditingController());
  bool loaded = false;
  final keys = [
    'nom',
    'prenom',
    'email',
    'telephone',
    'adresse',
    'ville',
    'avatarUrl',
  ];
  @override
  Widget build(BuildContext context) {
    final l = context.watch<LangContext>();
    final u = context.watch<AuthContext>().user;
    if (u == null) {
      return PageShell(
        title: l.tr('profile'),
        child: Center(child: Text(l.tr('ctLoginFirst'))),
      );
    }
    return PageShell(
      title: l.tr('profile'),
      child: FutureBuilder(
        future: loaded ? null : Api.get('/users/${u['id']}'),
        builder: (ctx, s) {
          if (s.hasError) {
            return Center(child: errorText(context, s.error!));
          }
          if (!s.hasData) {
            return loading();
          }
          if (!loaded) {
            final d = Map<String, dynamic>.from(s.data as Map);
            for (var i = 0; i < keys.length; i++) {
              c[i].text = '${d[keys[i]] ?? ''}';
            }
            loaded = true;
          }
          return ListView(
            padding: const EdgeInsets.all(20),
            children: [
              for (var i = 0; i < keys.length; i++)
                TextField(
                  controller: c[i],
                  decoration: InputDecoration(
                    labelText: l.tr(
                      [
                        'last',
                        'first',
                        'email',
                        'phone',
                        'address',
                        'city',
                        'avatarUrl',
                      ][i],
                    ),
                  ),
                ),
              FilledButton(
                onPressed: () async {
                  final auth = context.read<AuthContext>();
                  final token = auth.token;
                  final lang = context.read<LangContext>();
                  final messenger = ScaffoldMessenger.of(context);
                  final errorColor = Theme.of(context).colorScheme.error;
                  try {
                    final result = Map<String, dynamic>.from(
                      await Api.put('/users/${u['id']}', {
                        for (var i = 0; i < keys.length; i++)
                          keys[i]: c[i].text,
                      }),
                    );
                    if (!mounted) {
                      return;
                    }
                    await auth.login({
                      ...u,
                      ...result,
                      'token': token,
                    });
                    if (!mounted) {
                      return;
                    }
                    messenger.showSnackBar(SnackBar(content: Text(lang.tr('save'))));
                  } catch (e) {
                    if (!mounted) {
                      return;
                    }
                    messenger.showSnackBar(
                      SnackBar(
                        content: Text(
                          lang.err(e),
                          style: TextStyle(color: errorColor),
                        ),
                      ),
                    );
                  }
                },
                child: Text(l.tr('save')),
              ),
            ],
          );
        },
      ),
    );
  }
}
