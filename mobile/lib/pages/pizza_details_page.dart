import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../context/lang_context.dart';
import '../models/pizza.dart';
import '../navigation.dart';
import '../services/pizza_service.dart';
import '../theme/app_theme.dart';
import '../widgets/common.dart';
import '../widgets/images.dart';

class PizzaDetailsPage extends StatefulWidget {
  final int pizzaId;
  final Navigate go;

  const PizzaDetailsPage({super.key, required this.pizzaId, required this.go});

  @override
  State<PizzaDetailsPage> createState() => _PizzaDetailsPageState();
}

class _PizzaDetailsPageState extends State<PizzaDetailsPage> {
  PizzaDetails? _details;
  bool _loading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    final lang = context.read<LangContext>();
    try {
      final d = await PizzaService.details(widget.pizzaId);
      if (!mounted) return;
      setState(() => _details = d);
    } catch (e) {
      if (mounted) setState(() => _error = lang.err(e));
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final lang = context.watch<LangContext>();
    final p = Pal.of(context);

    if (_loading) return LoadingView(label: lang.tr('dtLoading'));

    final d = _details;
    if (d == null) {
      return ListView(
        padding: const EdgeInsets.all(16),
        children: [
          NoticeBanner(ok: false, text: _error ?? lang.tr('dtNotFound')),
          TextButton(
            onPressed: () => widget.go(AppPage.menu),
            child: Text(lang.tr('dtBack')),
          ),
        ],
      );
    }

    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 8, 16, 24),
      children: [
        Align(
          alignment: AlignmentDirectional.centerStart,
          child: TextButton(
            onPressed: () => widget.go(AppPage.menu),
            child: Text(lang.tr('dtBack')),
          ),
        ),
        ClipRRect(
          borderRadius: BorderRadius.circular(AppTheme.radius),
          child: AspectRatio(
            aspectRatio: 16 / 10,
            child: PizzaImage(name: d.name, imageUrl: d.imageUrl),
          ),
        ),
        const SizedBox(height: 18),
        Text(
          lang.tr('dtEyebrow'),
          style: TextStyle(
              color: p.accent,
              fontSize: 12,
              fontWeight: FontWeight.w800,
              letterSpacing: 1.6),
        ),
        const SizedBox(height: 4),
        Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Expanded(
              child: Text(
                lang.nm(d.name).toUpperCase(),
                style: TextStyle(
                    color: p.ink,
                    fontSize: 28,
                    height: 1.1,
                    fontWeight: FontWeight.w900),
              ),
            ),
            const SizedBox(width: 10),
            Text(money(d.basePrice),
                style: TextStyle(
                    color: p.accent, fontSize: 20, fontWeight: FontWeight.w900)),
          ],
        ),
        const SizedBox(height: 8),
        Text(
          d.description.isEmpty
              ? lang.tr('mnDefaultDesc')
              : lang.nm(d.description),
          style: TextStyle(color: p.muted, height: 1.45, fontSize: 15),
        ),
        const SizedBox(height: 20),
        PpCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              SectionTitle(lang.tr('dtBase')),
              Wrap(
                spacing: 10,
                runSpacing: 10,
                children: [
                  for (final t in d.defaultToppings)
                    Container(
                      padding: const EdgeInsets.fromLTRB(6, 6, 12, 6),
                      decoration: BoxDecoration(
                        color: p.accentSoft,
                        borderRadius: BorderRadius.circular(999),
                      ),
                      child: Row(
                        mainAxisSize: MainAxisSize.min,
                        children: [
                          ToppingImage(name: t.name, size: 28),
                          const SizedBox(width: 8),
                          Text(lang.nm(t.name),
                              style: TextStyle(
                                  color: p.ink, fontWeight: FontWeight.w700)),
                        ],
                      ),
                    ),
                ],
              ),
            ],
          ),
        ),
        const SizedBox(height: 14),
        PpCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              SectionTitle(lang.tr('dtSizes')),
              for (final s in d.sizes)
                Padding(
                  padding: const EdgeInsets.only(bottom: 8),
                  child: Row(
                    children: [
                      Expanded(
                        child: Text(lang.nm(s.name),
                            style: TextStyle(
                                color: p.ink, fontWeight: FontWeight.w700)),
                      ),
                      if (s.diameterCm != null)
                        Text('${s.diameterCm} ${lang.tr('cm')}',
                            style: TextStyle(color: p.muted)),
                    ],
                  ),
                ),
            ],
          ),
        ),
        const SizedBox(height: 14),
        PpCard(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              SectionTitle(lang.tr('dtDoughs')),
              for (final dough in d.doughs)
                Padding(
                  padding: const EdgeInsets.only(bottom: 10),
                  child: Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(lang.nm(dough.name),
                                style: TextStyle(
                                    color: p.ink, fontWeight: FontWeight.w700)),
                            if (dough.description.isNotEmpty)
                              Text(lang.nm(dough.description),
                                  style: TextStyle(
                                      color: p.muted, fontSize: 13)),
                          ],
                        ),
                      ),
                      if (dough.supplement > 0)
                        Text('+${money(dough.supplement)}',
                            style: TextStyle(
                                color: p.accent, fontWeight: FontWeight.w800)),
                    ],
                  ),
                ),
            ],
          ),
        ),
        const SizedBox(height: 20),
        FilledButton(
          onPressed: () => widget.go(AppPage.composer, pizzaId: d.id),
          child: Text(lang.tr('dtCustomize')),
        ),
      ],
    );
  }
}
