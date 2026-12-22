import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../context/auth_context.dart';
import '../context/lang_context.dart';
import '../theme/app_theme.dart';
import '../widgets/common.dart';
import '../widgets/form_fields.dart';

class LoginPage extends StatefulWidget {
  final VoidCallback onSuccess;
  final VoidCallback onGoRegister;

  const LoginPage({
    super.key,
    required this.onSuccess,
    required this.onGoRegister,
  });

  @override
  State<LoginPage> createState() => _LoginPageState();
}

class _LoginPageState extends State<LoginPage> {
  final _email = TextEditingController();
  final _pwd = TextEditingController();
  String? _emailError;
  String? _pwdError;
  String? _error;
  bool _busy = false;

  @override
  void dispose() {
    _email.dispose();
    _pwd.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    if (_busy) return;
    final lang = context.read<LangContext>();
    final auth = context.read<AuthContext>();

    final mail = _email.text.trim();
    String? emailErr;
    String? pwdErr;
    if (mail.isEmpty) {
      emailErr = lang.tr('lgEmailMissing');
    } else if (!isValidEmail(mail)) {
      emailErr = lang.tr('lgEmailInvalid');
    }
    if (_pwd.text.isEmpty) {
      pwdErr = lang.tr('lgPwdMissing');
    }
    setState(() {
      _emailError = emailErr;
      _pwdError = pwdErr;
      _error = null;
    });
    if (emailErr != null || pwdErr != null) return;

    setState(() => _busy = true);
    try {
      await auth.login(mail, _pwd.text);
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
          constraints: const BoxConstraints(maxWidth: 440),
          child: PpCard(
            padding: const EdgeInsets.all(24),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                const Text('🍕',
                    textAlign: TextAlign.center, style: TextStyle(fontSize: 40)),
                const SizedBox(height: 6),
                Text(
                  lang.tr('lgTitle').toUpperCase(),
                  textAlign: TextAlign.center,
                  style: TextStyle(
                      color: p.ink,
                      fontSize: 28,
                      fontWeight: FontWeight.w900,
                      letterSpacing: 0.6),
                ),
                const SizedBox(height: 20),
                if (_error != null) NoticeBanner(ok: false, text: _error!),
                PpField(
                  controller: _email,
                  label: lang.tr('lgEmail'),
                  errorText: _emailError,
                  keyboard: TextInputType.emailAddress,
                  action: TextInputAction.next,
                ),
                PpField(
                  controller: _pwd,
                  label: lang.tr('lgPwd'),
                  errorText: _pwdError,
                  obscure: true,
                  action: TextInputAction.done,
                  onSubmitted: (_) => _submit(),
                ),
                const SizedBox(height: 4),
                FilledButton(
                  onPressed: _busy ? null : _submit,
                  child: Text(
                      (_busy ? lang.tr('lgBusy') : lang.tr('lgSubmit'))
                          .toUpperCase()),
                ),
                const SizedBox(height: 12),
                Wrap(
                  alignment: WrapAlignment.center,
                  crossAxisAlignment: WrapCrossAlignment.center,
                  children: [
                    Text(lang.tr('lgNoAccount'),
                        style: TextStyle(color: p.muted)),
                    TextButton(
                      onPressed: widget.onGoRegister,
                      child: Text(lang.tr('lgCreate')),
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
