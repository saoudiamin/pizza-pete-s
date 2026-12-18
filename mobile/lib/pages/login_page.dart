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
  final email = TextEditingController();
  final password = TextEditingController();
  Object? error;
  String? emailError;
  String? passwordError;
  bool busy = false;

  @override
  void dispose() {
    email.dispose();
    password.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    final l = context.read<LangContext>();
    final auth = context.read<AuthContext>();
    final navigator = Navigator.of(context);

    final mail = email.text.trim();
    String? eErr;
    String? pErr;
    if (mail.isEmpty) {
      eErr = l.tr('lgEmailMissing');
    } else if (!RegExp(r'^[^@\s]+@[^@\s]+\.[^@\s]+$').hasMatch(mail)) {
      eErr = l.tr('lgEmailInvalid');
    }
    if (password.text.isEmpty) {
      pErr = l.tr('lgPwdMissing');
    }
    setState(() {
      emailError = eErr;
      passwordError = pErr;
      error = null;
    });
    if (eErr != null || pErr != null) {
      return;
    }

    setState(() => busy = true);
    try {
      final u = await AuthService.login(mail, password.text);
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
  }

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
            keyboardType: TextInputType.emailAddress,
            decoration: InputDecoration(
              labelText: l.tr('lgEmail'),
              errorText: emailError,
            ),
          ),
          const SizedBox(height: 14),
          TextField(
            controller: password,
            obscureText: true,
            onSubmitted: (_) => busy ? null : _submit(),
            decoration: InputDecoration(
              labelText: l.tr('lgPwd'),
              errorText: passwordError,
            ),
          ),
          if (error != null) errorText(context, error!),
          const SizedBox(height: 20),
          FilledButton(
            onPressed: busy ? null : _submit,
            child: Text(busy ? l.tr('lgBusy') : l.tr('lgSubmit')),
          ),
          TextButton(
            onPressed: () => Navigator.pushNamed(context, '/register'),
            child: Text(l.tr('lgCreate')),
          ),
        ],
      ),
    );
  }
}
