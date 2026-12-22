import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../context/auth_context.dart';
import '../context/cart_context.dart';
import '../context/lang_context.dart';
import '../models/pizza.dart';
import '../navigation.dart';
import '../services/pizza_service.dart';
import '../theme/app_theme.dart';
import '../widgets/common.dart';
import '../widgets/images.dart';

class MenuPage extends StatefulWidget {
  final Navigate go;
  const MenuPage({super.key, required this.go});

  @override
  State<MenuPage> createState() => _MenuPageState();
}

class _MenuPageState extends State<MenuPage> {
  List<Pizza> _pizzas = [];
  bool _loading = true;
  String? _loadError;
  int? _addingId;
  NoticeBanner? _notice;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    final lang = context.read<LangContext>();
    setState(() {
      _loading = true;
      _loadError = null;
    });
    try {
      final list = await PizzaService.list();
      if (!mounted) return;
      setState(() => _pizzas = list);
    } catch (e) {
      if (mounted) setState(() => _loadError = lang.err(e));
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  void _showError(String text, {bool needLogin = false}) {
    final lang = context.read<LangContext>();
    setState(() {
      _notice = NoticeBanner(
        ok: false,
        text: text,
        actionLabel: needLogin ? lang.tr('login') : null,
        onAction: needLogin ? () => widget.go(AppPage.login) : null,
      );
    });
  }

  /// Ajout rapide : taille « moyenne » (ou première) et première pâte, comme le web.
  Future<void> _quickAdd(Pizza pizza) async {
    if (_addingId != null) return;
    final lang = context.read<LangContext>();
    final auth = context.read<AuthContext>();
    final cart = context.read<CartContext>();

    if (!auth.isLoggedIn) {
      _showError(lang.tr('ctLoginFirst'), needLogin: true);
      return;
    }
    setState(() {
      _addingId = pizza.id;
      _notice = null;
    });
    try {
      final details = await PizzaService.details(pizza.id);
      final size = details.defaultSize;
      final dough = details.defaultDough;
      if (size == null || dough == null) {
        throw Exception(lang.tr('mnNoDefault'));
      }
      await cart.add(pizzaId: pizza.id, sizeId: size.id, doughId: dough.id);
      if (!mounted) return;
      setState(() {
        _notice = NoticeBanner(
          ok: true,
          text: lang.tr('mnAdded', {'name': lang.nm(pizza.name)}),
          actionLabel: lang.tr('navCart'),
          onAction: () => widget.go(AppPage.cart),
        );
      });
    } catch (e) {
      if (mounted) _showError(_plainError(lang, e));
    } finally {
      if (mounted) setState(() => _addingId = null);
    }
  }

  String _plainError(LangContext lang, Object e) {
    final text = lang.err(e);
    return text.startsWith('Exception: ')
        ? text.substring('Exception: '.length)
        : text;
  }

  @override
  Widget build(BuildContext context) {
    final lang = context.watch<LangContext>();
    final p = Pal.of(context);

    if (_loading) return LoadingView(label: lang.tr('mnLoading'));

    if (_loadError != null) {
      return ListView(
        padding: const EdgeInsets.all(16),
        children: [
          NoticeBanner(
            ok: false,
            text: _loadError!,
            actionLabel: '↻',
            onAction: _load,
          ),
        ],
      );
    }

    return RefreshIndicator(
      color: p.accent,
      onRefresh: _load,
      child: ListView(
        padding: const EdgeInsets.fromLTRB(16, 20, 16, 24),
        children: [
          PageHeader(
            eyebrow: lang.tr('mnEyebrow'),
            title: lang.tr('mnTitle'),
            subtitle: lang.tr('mnSubtitle'),
          ),
          ?_notice,
          if (_pizzas.isEmpty)
            EmptyState(text: lang.tr('mnLoadFail'))
          else
            for (final pizza in _pizzas)
              Padding(
                padding: const EdgeInsets.only(bottom: 16),
                child: _PizzaCard(
                  pizza: pizza,
                  adding: _addingId == pizza.id,
                  onAdd: () => _quickAdd(pizza),
                  onDetails: () => widget.go(AppPage.details, pizzaId: pizza.id),
                  onCustomize: () =>
                      widget.go(AppPage.composer, pizzaId: pizza.id),
                ),
              ),
        ],
      ),
    );
  }
}

class _PizzaCard extends StatelessWidget {
  final Pizza pizza;
  final bool adding;
  final VoidCallback onAdd;
  final VoidCallback onDetails;
  final VoidCallback onCustomize;

  const _PizzaCard({
    required this.pizza,
    required this.adding,
    required this.onAdd,
    required this.onDetails,
    required this.onCustomize,
  });

  @override
  Widget build(BuildContext context) {
    final lang = context.watch<LangContext>();
    final p = Pal.of(context);
    final desc = pizza.description.isEmpty
        ? lang.tr('mnDefaultDesc')
        : lang.nm(pizza.description);

    return PpCard(
      padding: EdgeInsets.zero,
      onTap: onDetails,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          AspectRatio(
            aspectRatio: 16 / 9,
            child: PizzaImage(name: pizza.name, imageUrl: pizza.imageUrl),
          ),
          Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Expanded(
                      child: Text(
                        lang.nm(pizza.name).toUpperCase(),
                        style: TextStyle(
                          color: p.ink,
                          fontSize: 20,
                          fontWeight: FontWeight.w900,
                          letterSpacing: 0.6,
                        ),
                      ),
                    ),
                    const SizedBox(width: 10),
                    Text(
                      money(pizza.basePrice),
                      style: TextStyle(
                        color: p.accent,
                        fontSize: 18,
                        fontWeight: FontWeight.w900,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 6),
                Text(desc,
                    style: TextStyle(color: p.muted, height: 1.4, fontSize: 14)),
                const SizedBox(height: 14),
                SizedBox(
                  width: double.infinity,
                  child: FilledButton(
                    onPressed: adding ? null : onAdd,
                    child: Text(
                        (adding ? lang.tr('mnAdding') : lang.tr('mnAddBadge'))
                            .toUpperCase()),
                  ),
                ),
                const SizedBox(height: 8),
                Row(
                  children: [
                    Expanded(
                      child: OutlinedButton(
                        onPressed: onDetails,
                        child: Text(lang.tr('mnDetails')),
                      ),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: OutlinedButton(
                        onPressed: onCustomize,
                        child: Text(lang.tr('mnCustomize'),
                            overflow: TextOverflow.ellipsis),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
