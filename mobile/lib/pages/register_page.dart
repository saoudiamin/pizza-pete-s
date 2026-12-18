import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../context/auth_context.dart';
import '../context/lang_context.dart';
import '../services/auth_service.dart';
import '../widgets/common.dart';

class RegisterPage extends StatefulWidget {
  const RegisterPage({super.key});
  @override
  State<RegisterPage> createState() => _RegisterPageState();
}

class _RegisterPageState extends State<RegisterPage> {
  final first = TextEditingController();
  final last = TextEditingController();
  final email = TextEditingController();
  final phone = TextEditingController();
  final password = TextEditingController();
  final confirm = TextEditingController();
  final Map<String, String?> errors = {};
  Object? error;
  bool busy = false;

  @override
  void dispose() {
    for (final c in [first, last, email, phone, password, confirm]) {
      c.dispose();
    }
    super.dispose();
  }

  Future<void> _submit() async {
    if (busy) {
      return;
    }
    final l = context.read<LangContext>();
    final auth = context.read<AuthContext>();
    final navigator = Navigator.of(context);

    final mail = email.text.trim();
    final e = <String, String?>{};
    if (first.text.trim().isEmpty) {
      e['first'] = l.tr('rgFirst');
    }
    if (last.text.trim().isEmpty) {
      e['last'] = l.tr('rgLast');
    }
    if (mail.isEmpty) {
      e['email'] = l.tr('lgEmailMissing');
    } else if (!RegExp(r'^[^@\s]+@[^@\s]+\.[^@\s]+$').hasMatch(mail)) {
      e['email'] = l.tr('lgEmailInvalid');
    }
    if (phone.text.trim().isEmpty) {
      e['phone'] = l.tr('rgPhone');
    }
    if (password.text.length < 6) {
      e['password'] = l.tr('rgShort');
    }
    if (confirm.text != password.text) {
      e['confirm'] = l.tr('rgMismatch');
    }
    setState(() {
      errors
        ..clear()
        ..addAll(e);
      error = null;
    });
    if (e.isNotEmpty) {
      return;
    }

    setState(() => busy = true);
    try {
      final res = await AuthService.register({
        'nom': last.text.trim(),
        'prenom': first.text.trim(),
        'email': mail,
        'telephone': phone.text.trim(),
        'password': password.text,
      });
      if (!mounted) {
        return;
      }
      await auth.login(Map<String, dynamic>.from(res));
      if (!mounted) {
        return;
      }
      navigator.pop();
    } catch (ex) {
      if (mounted) {
        setState(() => error = ex);
      }
    } finally {
      if (mounted) {
        setState(() => busy = false);
      }
    }
  }

  Widget _field(
    String key,
    TextEditingController c,
    String label, {
    bool obscure = false,
    TextInputType? type,
  }) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 14),
      child: TextField(
        controller: c,
        obscureText: obscure,
        keyboardType: type,
        decoration: InputDecoration(labelText: label, errorText: errors[key]),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final l = context.watch<LangContext>();
    return PageShell(
      title: l.tr('rgTitle'),
      child: ListView(
        padding: const EdgeInsets.all(24),
        children: [
          Text(l.tr('rgIntro')),
          const SizedBox(height: 16),
          _field('first', first, l.tr('rgFirst')),
          _field('last', last, l.tr('rgLast')),
          _field(
            'email',
            email,
            l.tr('rgEmail'),
            type: TextInputType.emailAddress,
          ),
          _field('phone', phone, l.tr('rgPhone'), type: TextInputType.phone),
          _field('password', password, l.tr('rgPwd'), obscure: true),
          _field('confirm', confirm, l.tr('rgConfirm'), obscure: true),
          if (error != null) errorText(context, error!),
          const SizedBox(height: 8),
          FilledButton(
            onPressed: busy ? null : _submit,
            child: Text(busy ? l.tr('rgBusy') : l.tr('rgSubmit')),
          ),
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: Text(l.tr('rgLogin')),
          ),
        ],
      ),
    );
  }
}
