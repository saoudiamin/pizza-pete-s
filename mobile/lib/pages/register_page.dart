import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../context/lang_context.dart';
import '../services/auth_service.dart';
import '../widgets/common.dart';

class RegisterPage extends StatefulWidget {
  const RegisterPage({super.key});
  @override
  State<RegisterPage> createState() => _RegisterPageState();
}

class _RegisterPageState extends State<RegisterPage> {
  final fields = List.generate(5, (_) => TextEditingController());
  Object? error;
  @override
  Widget build(BuildContext context) {
    final l = context.watch<LangContext>();
    final labels = ['first', 'last', 'email', 'phone', 'password'];
    return PageShell(
      title: l.tr('register'),
      child: ListView(
        padding: const EdgeInsets.all(24),
        children: [
          for (var i = 0; i < fields.length; i++)
            TextField(
              controller: fields[i],
              obscureText: i == 4,
              decoration: InputDecoration(labelText: l.tr(labels[i])),
            ),
          if (error != null) errorText(context, error!),
          FilledButton(
            onPressed: () async {
              try {
                await AuthService.register({
                  'prenom': fields[0].text,
                  'nom': fields[1].text,
                  'email': fields[2].text,
                  'telephone': fields[3].text,
                  'password': fields[4].text,
                });
                if (context.mounted) {
                  Navigator.pop(context);
                }
              } catch (e) {
                setState(() => error = e);
              }
            },
            child: Text(l.tr('register')),
          ),
        ],
      ),
    );
  }
}
