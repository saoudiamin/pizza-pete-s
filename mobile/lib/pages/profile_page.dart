import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../context/auth_context.dart';
import '../context/lang_context.dart';
import '../models/profile.dart';
import '../navigation.dart';
import '../services/user_service.dart';
import '../theme/app_theme.dart';
import '../widgets/common.dart';
import '../widgets/form_fields.dart';
import '../widgets/images.dart';

class ProfilePage extends StatefulWidget {
  final Navigate go;
  const ProfilePage({super.key, required this.go});

  @override
  State<ProfilePage> createState() => _ProfilePageState();
}

class _ProfilePageState extends State<ProfilePage> {
  UserProfile? _profile;
  bool _loading = true;
  bool _editing = false;
  bool _saving = false;
  NoticeBanner? _notice;

  final _first = TextEditingController();
  final _last = TextEditingController();
  final _email = TextEditingController();
  final _phone = TextEditingController();
  final _address = TextEditingController();
  final _city = TextEditingController();
  final Map<String, String> _errors = {};

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    for (final c in [_first, _last, _email, _phone, _address, _city]) {
      c.dispose();
    }
    super.dispose();
  }

  void _fill(UserProfile pr) {
    _first.text = pr.prenom;
    _last.text = pr.nom;
    _email.text = pr.email;
    _phone.text = pr.telephone;
    _address.text = pr.adresse;
    _city.text = pr.ville;
  }

  Future<void> _load() async {
    final lang = context.read<LangContext>();
    final auth = context.read<AuthContext>();
    if (!auth.isLoggedIn) {
      setState(() => _loading = false);
      return;
    }
    try {
      final pr = await UserService.get(auth.userId);
      if (!mounted) return;
      setState(() => _profile = pr);
    } catch (_) {
      if (mounted) {
        setState(() {
          _notice = NoticeBanner(ok: false, text: lang.tr('pfLoadErr'));
        });
      }
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  void _startEdit() {
    final pr = _profile;
    if (pr == null) return;
    _fill(pr);
    setState(() {
      _errors.clear();
      _notice = null;
      _editing = true;
    });
  }

  Future<void> _save() async {
    if (_saving) return;
    final lang = context.read<LangContext>();
    final auth = context.read<AuthContext>();
    final current = _profile;
    final session = auth.user;
    if (current == null || session == null) return;

    final errs = <String, String>{};
    if (_first.text.trim().isEmpty) errs['first'] = lang.tr('pfFirst');
    if (_last.text.trim().isEmpty) errs['last'] = lang.tr('pfLast');
    if (!isValidEmail(_email.text)) errs['email'] = lang.tr('lgEmailInvalid');
    if (_phone.text.trim().isEmpty) errs['phone'] = lang.tr('pfPhone');
    setState(() {
      _errors
        ..clear()
        ..addAll(errs);
    });
    if (errs.isNotEmpty) return;

    setState(() {
      _saving = true;
      _notice = null;
    });
    try {
      final updated = await UserService.update(
        auth.userId,
        UserProfile(
          nom: _last.text.trim(),
          prenom: _first.text.trim(),
          email: _email.text.trim(),
          telephone: _phone.text.trim(),
          adresse: _address.text.trim(),
          ville: _city.text.trim(),
          avatarUrl: current.avatarUrl, // la photo n'est pas modifiée ici
        ),
      );
      await auth.updateUser(session.copyWith(
        email: updated.email,
        prenom: updated.prenom,
        nom: updated.nom,
        telephone: updated.telephone,
      ));
      if (!mounted) return;
      setState(() {
        _profile = updated;
        _editing = false;
        _notice = NoticeBanner(ok: true, text: lang.tr('pfUpdated'));
      });
    } catch (e) {
      if (mounted) {
        setState(() {
          _notice = NoticeBanner(ok: false, text: lang.err(e));
        });
      }
    } finally {
      if (mounted) setState(() => _saving = false);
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
            eyebrow: lang.tr('profile').toUpperCase(),
            title: lang.tr('pfTitle'),
          ),
          PpCard(
            child: Column(
              children: [
                Text(lang.tr('pfNeedLogin'),
                    textAlign: TextAlign.center,
                    style: TextStyle(color: p.muted, height: 1.4)),
                const SizedBox(height: 14),
                FilledButton(
                  onPressed: () => widget.go(AppPage.login),
                  child: Text(lang.tr('pfLogin')),
                ),
              ],
            ),
          ),
        ],
      );
    }

    if (_loading) return LoadingView(label: lang.tr('pfLoading'));

    final pr = _profile;
    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 20, 16, 24),
      children: [
        PageHeader(
          eyebrow: lang.tr('profile').toUpperCase(),
          title: lang.tr('pfTitle'),
          subtitle: lang.tr('pfSubtitle'),
        ),
        ?_notice,
        if (pr != null) ...[
          Center(child: Avatar(avatarUrl: pr.avatarUrl)),
          const SizedBox(height: 18),
          if (_editing) _editCard(lang, p) else _viewCard(lang, pr, p),
        ],
        const SizedBox(height: 18),
        OutlinedButton(
          onPressed: () async {
            final nav = widget.go;
            await auth.logout();
            nav(AppPage.menu);
          },
          child: Text(lang.tr('logout').toUpperCase()),
        ),
      ],
    );
  }

  Widget _viewCard(LangContext lang, UserProfile pr, Pal p) {
    Widget row(String label, String value) => Padding(
          padding: const EdgeInsets.symmetric(vertical: 8),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              SizedBox(
                width: 110,
                child: Text(label,
                    style: TextStyle(
                        color: p.muted,
                        fontSize: 12,
                        fontWeight: FontWeight.w800,
                        letterSpacing: 0.6)),
              ),
              Expanded(
                child: Text(value.isEmpty ? '—' : value,
                    style: TextStyle(
                        color: p.ink,
                        fontSize: 15,
                        fontWeight: FontWeight.w600)),
              ),
            ],
          ),
        );

    return PpCard(
      padding: const EdgeInsets.all(18),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          row(lang.tr('pfFirst'), pr.prenom),
          const Divider(),
          row(lang.tr('pfLast'), pr.nom),
          const Divider(),
          row(lang.tr('pfEmail'), pr.email),
          const Divider(),
          row(lang.tr('pfPhone'), pr.telephone),
          const Divider(),
          row(lang.tr('pfAddress'), pr.adresse),
          const Divider(),
          row(lang.tr('pfCity'), pr.ville),
          const SizedBox(height: 14),
          FilledButton(
            onPressed: _startEdit,
            child: Text(lang.tr('pfEdit')),
          ),
        ],
      ),
    );
  }

  Widget _editCard(LangContext lang, Pal p) {
    return PpCard(
      padding: const EdgeInsets.all(18),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text(lang.tr('pfEditTitle'),
              style: TextStyle(
                  color: p.ink, fontWeight: FontWeight.w900, fontSize: 16)),
          const SizedBox(height: 14),
          PpField(
              controller: _first,
              label: lang.tr('pfFirst'),
              errorText: _errors['first'],
              action: TextInputAction.next),
          PpField(
              controller: _last,
              label: lang.tr('pfLast'),
              errorText: _errors['last'],
              action: TextInputAction.next),
          PpField(
              controller: _email,
              label: lang.tr('pfEmail'),
              errorText: _errors['email'],
              keyboard: TextInputType.emailAddress,
              action: TextInputAction.next),
          PpField(
              controller: _phone,
              label: lang.tr('pfPhone'),
              errorText: _errors['phone'],
              keyboard: TextInputType.phone,
              action: TextInputAction.next),
          PpField(
              controller: _address,
              label: lang.tr('pfAddress'),
              action: TextInputAction.next),
          PpField(
              controller: _city,
              label: lang.tr('pfCity'),
              action: TextInputAction.done),
          FilledButton(
            onPressed: _saving ? null : _save,
            child: Text(_saving ? lang.tr('pfSaving') : lang.tr('pfSave')),
          ),
          const SizedBox(height: 8),
          OutlinedButton(
            onPressed: _saving ? null : () => setState(() => _editing = false),
            child: Text(lang.tr('pfCancel')),
          ),
        ],
      ),
    );
  }
}
