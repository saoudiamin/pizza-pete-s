import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../context/auth_context.dart';
import '../context/lang_context.dart';
import '../services/auth_service.dart';
import '../widgets/common.dart';

class LoginPage extends StatefulWidget {
  const LoginPage({super.key});
  @override
  State<LoginPage> createState() => _LoginPageState();
}

class _LoginPageState extends State<LoginPage> {
  final email = TextEditingController(), password = TextEditingController();
  Object? error;
  bool busy = false;
  @override
  Widget build(BuildContext context) {
    final l = context.watch<LangContext>();
    return PageShell(
      title: l.tr('login'),
      child: ListView(
        padding: const EdgeInsets.all(24),
        children: [
          TextField(
            controller: email,
            decoration: InputDecoration(labelText: l.tr('email')),
          ),
          TextField(
            controller: password,
            obscureText: true,
            decoration: InputDecoration(labelText: l.tr('password')),
          ),
          if (error != null) errorText(context, error!),
          const SizedBox(height: 20),
          FilledButton(
            onPressed: busy
                ? null
                : () async {
                    setState(() => busy = true);
                    final auth = context.read<AuthContext>();
                    final navigator = Navigator.of(context);
                    try {
                      final u = await AuthService.login(
                        email.text,
                        password.text,
                      );
                      if (!mounted) {
                        return;
                      }
                      await auth.login(u);
                      if (!mounted) {
                        return;
                      }
                      navigator.pop();
                    } catch (e) {
                      if (mounted) {
                        setState(() => error = e);
                      }
                    } finally {
                      if (mounted) {
                        setState(() => busy = false);
                      }
                    }
                  },
            child: Text(l.tr('login')),
          ),
          TextButton(
            onPressed: () => Navigator.pushNamed(context, '/register'),
            child: Text(l.tr('register')),
          ),
        ],
      ),
    );
  }
}
