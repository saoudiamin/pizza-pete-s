import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../context/auth_context.dart';
import '../context/lang_context.dart';
import '../theme/app_theme.dart';
import '../widgets/common.dart';
import '../widgets/form_fields.dart';

class RegisterPage extends StatefulWidget {
  final VoidCallback onSuccess;
  final VoidCallback onGoLogin;

  const RegisterPage({
    super.key,
    required this.onSuccess,
    required this.onGoLogin,
  });

  @override
  State<RegisterPage> createState() => _RegisterPageState();
}

class _RegisterPageState extends State<RegisterPage> {
  final _first = TextEditingController();
  final _last = TextEditingController();
  final _email = TextEditingController();
  final _phone = TextEditingController();
  final _pwd = TextEditingController();
  final _confirm = TextEditingController();
  final Map<String, String> _errors = {};
  String? _error;
  bool _busy = false;

  @override
  void dispose() {
    for (final c in [_first, _last, _email, _phone, _pwd, _confirm]) {
      c.dispose();
    }
    super.dispose();
  }

  Future<void> _submit() async {
    if (_busy) return;
    final lang = context.read<LangContext>();
    final auth = context.read<AuthContext>();

    final mail = _email.text.trim();
    final errs = <String, String>{};
    if (_first.text.trim().isEmpty) errs['first'] = lang.tr('rgFirst');
    if (_last.text.trim().isEmpty) errs['last'] = lang.tr('rgLast');
    if (mail.isEmpty) {
      errs['email'] = lang.tr('lgEmailMissing');
    } else if (!isValidEmail(mail)) {
      errs['email'] = lang.tr('lgEmailInvalid');
    }
    if (_phone.text.trim().isEmpty) errs['phone'] = lang.tr('rgPhone');
    if (_pwd.text.length < 6) errs['pwd'] = lang.tr('rgShort');
    if (_confirm.text != _pwd.text) errs['confirm'] = lang.tr('rgMismatch');

    setState(() {
      _errors
        ..clear()
        ..addAll(errs);
      _error = null;
    });
    if (errs.isNotEmpty) return;

    setState(() => _busy = true);
    try {
      await auth.register(
        nom: _last.text,
        prenom: _first.text,
        email: mail,
        telephone: _phone.text,
        password: _pwd.text,
      );
      if (!mounted) return;
      widget.onSuccess();
    } catch (e) {
      if (mounted) setState(() => _error = lang.err(e));
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final lang = context.watch<LangContext>();
    final p = Pal.of(context);
    return Center(
      child: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 460),
          child: PpCard(
            padding: const EdgeInsets.all(24),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                Text(
                  lang.tr('rgTitle').toUpperCase(),
                  textAlign: TextAlign.center,
                  style: TextStyle(
                      color: p.ink,
                      fontSize: 26,
                      fontWeight: FontWeight.w900,
                      letterSpacing: 0.6),
                ),
                const SizedBox(height: 8),
                Text(lang.tr('rgIntro'),
                    textAlign: TextAlign.center,
                    style: TextStyle(color: p.muted, height: 1.4)),
                const SizedBox(height: 20),
                if (_error != null) NoticeBanner(ok: false, text: _error!),
                PpField(
                  controller: _first,
                  label: lang.tr('rgFirst'),
                  errorText: _errors['first'],
                  action: TextInputAction.next,
                ),
                PpField(
                  controller: _last,
                  label: lang.tr('rgLast'),
                  errorText: _errors['last'],
                  action: TextInputAction.next,
                ),
                PpField(
                  controller: _email,
                  label: lang.tr('rgEmail'),
                  errorText: _errors['email'],
                  keyboard: TextInputType.emailAddress,
                  action: TextInputAction.next,
                ),
                PpField(
                  controller: _phone,
                  label: lang.tr('rgPhone'),
                  hint: '22 123 456',
                  errorText: _errors['phone'],
                  keyboard: TextInputType.phone,
                  action: TextInputAction.next,
                ),
                PpField(
                  controller: _pwd,
                  label: lang.tr('rgPwd'),
                  errorText: _errors['pwd'],
                  obscure: true,
                  action: TextInputAction.next,
                ),
                PpField(
                  controller: _confirm,
                  label: lang.tr('rgConfirm'),
                  errorText: _errors['confirm'],
                  obscure: true,
                  action: TextInputAction.done,
                  onSubmitted: (_) => _submit(),
                ),
                const SizedBox(height: 4),
                FilledButton(
                  onPressed: _busy ? null : _submit,
                  child: Text(
                      (_busy ? lang.tr('rgBusy') : lang.tr('rgSubmit'))
                          .toUpperCase()),
                ),
                const SizedBox(height: 12),
                Wrap(
                  alignment: WrapAlignment.center,
                  crossAxisAlignment: WrapCrossAlignment.center,
                  children: [
                    Text(lang.tr('rgHave'), style: TextStyle(color: p.muted)),
                    TextButton(
                      onPressed: widget.onGoLogin,
                      child: Text(lang.tr('rgLogin')),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
