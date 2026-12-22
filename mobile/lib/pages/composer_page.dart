import 'dart:math';
import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../context/auth_context.dart';
import '../context/cart_context.dart';
import '../context/lang_context.dart';
import '../models/pizza.dart';
import '../navigation.dart';
import '../services/cart_service.dart';
import '../services/pizza_service.dart';
import '../theme/app_theme.dart';
import '../widgets/common.dart';
import '../widgets/images.dart';

class ComposerPage extends StatefulWidget {
  final int? initialPizzaId;
  final Navigate go;

  const ComposerPage({super.key, this.initialPizzaId, required this.go});

  @override
  State<ComposerPage> createState() => _ComposerPageState();
}

class _ComposerPageState extends State<ComposerPage> {
  List<Pizza> _pizzas = [];
  List<Topping> _allToppings = [];
  PizzaDetails? _details;
  int? _pizzaId;
  int? _sizeId;
  int? _doughId;
  final Set<int> _removed = {};
  final Set<int> _added = {};
  int _quantity = 1;
  bool _loading = true;
  bool _submitting = false;
  NoticeBanner? _notice;
  final ScrollController _scroll = ScrollController();

  @override
  void initState() {
    super.initState();
    _init();
  }

  @override
  void dispose() {
    _scroll.dispose();
    super.dispose();
  }

  Future<void> _init() async {
    final lang = context.read<LangContext>();
    try {
      final pizzas = await PizzaService.list();
      final toppings = await PizzaService.toppings();
      if (!mounted) return;
      _pizzas = pizzas;
      _allToppings = toppings;
      final wanted = widget.initialPizzaId;
      final start = (wanted != null && pizzas.any((p) => p.id == wanted))
          ? wanted
          : (pizzas.isEmpty ? null : pizzas.first.id);
      if (start != null) await _selectPizza(start);
    } catch (_) {
      if (mounted) _setError(lang.tr('cpLoadErr'));
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  void _setError(String text, {bool needLogin = false}) {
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

  Future<void> _selectPizza(int id) async {
    final lang = context.read<LangContext>();
    try {
      final d = await PizzaService.details(id);
      if (!mounted) return;
      setState(() {
        _pizzaId = id;
        _details = d;
        _sizeId = d.defaultSize?.id;
        _doughId = d.defaultDough?.id;
        _removed.clear();
        _added.clear();
      });
    } catch (e) {
      if (mounted) _setError(lang.err(e));
    }
  }

  /// Garnitures sans doublon de nom (comme le web), seulement les disponibles.
  List<Topping> get _toppings {
    final seen = <String>{};
    final out = <Topping>[];
    for (final t in _allToppings) {
      final key = t.name.trim().toLowerCase();
      if (key.isEmpty || !t.available || !seen.add(key)) continue;
      out.add(t);
    }
    return out;
  }

  Set<int> get _baseIds =>
      (_details?.defaultToppings ?? const <Topping>[]).map((t) => t.id).toSet();

  bool _isSelected(Topping t) =>
      _baseIds.contains(t.id) ? !_removed.contains(t.id) : _added.contains(t.id);

  /// Retirer un ingrédient de base = REMOVE ; cocher un autre = ADD.
  void _toggle(Topping t) {
    setState(() {
      _notice = null;
      final target = _baseIds.contains(t.id) ? _removed : _added;
      if (!target.remove(t.id)) target.add(t.id);
    });
  }

  PizzaSize? get _size {
    final d = _details;
    if (d == null) return null;
    for (final s in d.sizes) {
      if (s.id == _sizeId) return s;
    }
    return null;
  }

  Dough? get _dough {
    final d = _details;
    if (d == null) return null;
    for (final x in d.doughs) {
      if (x.id == _doughId) return x;
    }
    return null;
  }

  /// prix = base × coefficient + supplément pâte + garnitures ajoutées
  double get _unitPrice {
    final d = _details;
    if (d == null) return 0;
    var extras = 0.0;
    for (final id in _added) {
      for (final t in _allToppings) {
        if (t.id == id) {
          extras += t.price;
          break;
        }
      }
    }
    final value =
        d.basePrice * (_size?.coefficient ?? 1) + (_dough?.supplement ?? 0) + extras;
    return double.parse(value.toStringAsFixed(2));
  }

  double get _total => double.parse((_unitPrice * _quantity).toStringAsFixed(2));

  String _summary(LangContext lang) {
    final parts = <String>[];
    final s = _size;
    final dough = _dough;
    if (s != null) parts.add(lang.nm(s.name));
    if (dough != null) parts.add(lang.nm(dough.name));
    for (final t in _allToppings) {
      if (_added.contains(t.id)) parts.add('+ ${lang.nm(t.name)}');
    }
    for (final t in _allToppings) {
      if (_removed.contains(t.id)) {
        parts.add(lang.tr('cpWithout', {'name': lang.nm(t.name)}));
      }
    }
    return parts.join(' · ');
  }

  Future<void> _surprise() async {
    if (_pizzas.isEmpty) return;
    final lang = context.read<LangContext>();
    final pizza = _pizzas[Random().nextInt(_pizzas.length)];
    await _selectPizza(pizza.id);
    if (!mounted) return;
    setState(() {
      _notice = NoticeBanner(
        ok: true,
        text: lang.tr('cpSurprise', {'name': lang.nm(pizza.name)}),
      );
    });
    if (_scroll.hasClients) {
      _scroll.animateTo(0,
          duration: const Duration(milliseconds: 300), curve: Curves.easeOut);
    }
  }

  Future<void> _addToCart() async {
    final lang = context.read<LangContext>();
    final auth = context.read<AuthContext>();
    final cart = context.read<CartContext>();
    final d = _details;
    if (d == null || _sizeId == null || _doughId == null || _submitting) return;

    if (!auth.isLoggedIn) {
      _setError(lang.tr('ctLoginFirst'), needLogin: true);
      return;
    }
    setState(() {
      _submitting = true;
      _notice = null;
    });
    final choices = <ToppingChoice>[
      for (final id in _added) ToppingChoice(id, 'ADD'),
      for (final id in _removed) ToppingChoice(id, 'REMOVE'),
    ];
    try {
      await cart.add(
        pizzaId: d.id,
        sizeId: _sizeId!,
        doughId: _doughId!,
        quantity: _quantity,
        toppings: choices,
      );
      if (!mounted) return;
      setState(() {
        _notice = NoticeBanner(
          ok: true,
          text: lang.tr('cpAdded', {
            'q': _quantity,
            'name': lang.nm(d.name),
            'total': _total.toStringAsFixed(2),
            'cur': currency,
          }),
          actionLabel: lang.tr('navCart'),
          onAction: () => widget.go(AppPage.cart),
        );
      });
    } catch (e) {
      if (mounted) _setError(lang.err(e));
    } finally {
      if (mounted) setState(() => _submitting = false);
    }
    if (mounted && _scroll.hasClients) {
      _scroll.animateTo(0,
          duration: const Duration(milliseconds: 300), curve: Curves.easeOut);
    }
  }

  @override
  Widget build(BuildContext context) {
    final lang = context.watch<LangContext>();
    final p = Pal.of(context);

    if (_loading) return LoadingView(label: lang.tr('cpLoading'));

    final d = _details;
    if (d == null) {
      return ListView(
        padding: const EdgeInsets.all(16),
        children: [
          ?_notice,
          EmptyState(text: lang.tr('cpLoadErr')),
        ],
      );
    }

    return Column(
      children: [
        Expanded(
          child: ListView(
            controller: _scroll,
            padding: const EdgeInsets.fromLTRB(16, 20, 16, 16),
            children: [
              PageHeader(
                eyebrow: lang.tr('cpEyebrow'),
                title: lang.tr('cpTitle'),
                subtitle: lang.tr('cpSubtitle'),
              ),
              Row(
                children: [
                  Expanded(
                    child: OutlinedButton(
                      onPressed: _surprise,
                      child: Text(lang.tr('cpSurpriseBtn'),
                          overflow: TextOverflow.ellipsis),
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: OutlinedButton(
                      onPressed: () => widget.go(AppPage.cart),
                      child: Text(lang.tr('cpMyCart'),
                          overflow: TextOverflow.ellipsis),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 14),
              ?_notice,
              _baseSection(lang, p),
              const SizedBox(height: 14),
              _sizeSection(lang, d),
              const SizedBox(height: 14),
              _doughSection(lang, d, p),
              const SizedBox(height: 14),
              _toppingsSection(lang, p),
              const SizedBox(height: 10),
              Text(lang.tr('cpNote'),
                  style: TextStyle(color: p.muted, fontSize: 12)),
            ],
          ),
        ),
        _bottomBar(lang, p),
      ],
    );
  }

  Widget _baseSection(LangContext lang, Pal p) {
    return PpCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SectionTitle(lang.tr('cpBase')),
          SizedBox(
            height: 150,
            child: ListView.separated(
              scrollDirection: Axis.horizontal,
              itemCount: _pizzas.length,
              separatorBuilder: (_, _) => const SizedBox(width: 10),
              itemBuilder: (_, i) {
                final pizza = _pizzas[i];
                final selected = pizza.id == _pizzaId;
                return SizedBox(
                  width: 120,
                  child: ChoiceTile(
                    selected: selected,
                    padding: const EdgeInsets.all(8),
                    onTap: () => _selectPizza(pizza.id),
                    child: Column(
                      children: [
                        Expanded(
                          child: ClipRRect(
                            borderRadius: BorderRadius.circular(10),
                            child: SizedBox(
                              width: double.infinity,
                              child: PizzaImage(
                                  name: pizza.name, imageUrl: pizza.imageUrl),
                            ),
                          ),
                        ),
                        const SizedBox(height: 6),
                        Text(lang.nm(pizza.name),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                            style: TextStyle(
                                color: p.ink,
                                fontWeight: FontWeight.w800,
                                fontSize: 13)),
                        Text(money(pizza.basePrice),
                            style: TextStyle(color: p.muted, fontSize: 12)),
                      ],
                    ),
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }

  Widget _sizeSection(LangContext lang, PizzaDetails d) {
    final p = Pal.of(context);
    return PpCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SectionTitle(lang.tr('cpSize'), hint: lang.tr('cpSizeHint')),
          Wrap(
            spacing: 10,
            runSpacing: 10,
            children: [
              for (final s in d.sizes)
                ChoiceTile(
                  selected: s.id == _sizeId,
                  onTap: () => setState(() => _sizeId = s.id),
                  child: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Text(lang.nm(s.name),
                          style: TextStyle(
                              color: p.ink, fontWeight: FontWeight.w800)),
                      if (s.diameterCm != null)
                        Text('${s.diameterCm} ${lang.tr('cm')}',
                            style: TextStyle(color: p.muted, fontSize: 12)),
                    ],
                  ),
                ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _doughSection(LangContext lang, PizzaDetails d, Pal p) {
    return PpCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SectionTitle(lang.tr('cpDough'), hint: lang.tr('cpDoughHint')),
          for (final dough in d.doughs.where((x) => x.available))
            Padding(
              padding: const EdgeInsets.only(bottom: 8),
              child: ChoiceTile(
                selected: dough.id == _doughId,
                onTap: () => setState(() => _doughId = dough.id),
                child: Row(
                  children: [
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(lang.nm(dough.name),
                              style: TextStyle(
                                  color: p.ink, fontWeight: FontWeight.w800)),
                          if (dough.description.isNotEmpty)
                            Text(lang.nm(dough.description),
                                style:
                                    TextStyle(color: p.muted, fontSize: 12)),
                        ],
                      ),
                    ),
                    Text(
                      dough.supplement > 0
                          ? '+${money(dough.supplement)}'
                          : lang.tr('cpArtisan'),
                      style: TextStyle(
                          color: p.accent,
                          fontWeight: FontWeight.w800,
                          fontSize: 12),
                    ),
                  ],
                ),
              ),
            ),
        ],
      ),
    );
  }

  Widget _toppingsSection(LangContext lang, Pal p) {
    final base = _baseIds;
    return PpCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SectionTitle(lang.tr('cpToppings'), hint: lang.tr('cpToppingsHint')),
          Wrap(
            spacing: 10,
            runSpacing: 10,
            children: [
              for (final t in _toppings)
                SizedBox(
                  width: 150,
                  child: ChoiceTile(
                    selected: _isSelected(t),
                    padding: const EdgeInsets.all(8),
                    onTap: () => _toggle(t),
                    child: Row(
                      children: [
                        ToppingImage(name: t.name, size: 36),
                        const SizedBox(width: 8),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(lang.nm(t.name),
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: TextStyle(
                                      color: p.ink,
                                      fontWeight: FontWeight.w800,
                                      fontSize: 13)),
                              Text(
                                base.contains(t.id)
                                    ? (_removed.contains(t.id)
                                        ? lang.tr('cpRemoved')
                                        : lang.tr('cpIncluded'))
                                    : '+${money(t.price)}',
                                style: TextStyle(
                                    color: _removed.contains(t.id)
                                        ? p.danger
                                        : p.muted,
                                    fontSize: 11),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _bottomBar(LangContext lang, Pal p) {
    return Container(
      padding: const EdgeInsets.fromLTRB(16, 10, 16, 12),
      decoration: BoxDecoration(
        color: p.surface,
        border: Border(top: BorderSide(color: p.border)),
      ),
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Align(
            alignment: AlignmentDirectional.centerStart,
            child: Text(_summary(lang),
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(color: p.muted, fontSize: 12)),
          ),
          const SizedBox(height: 8),
          Row(
            children: [
              QtyStepper(
                value: _quantity,
                min: 1,
                onChanged: (v) => setState(() => _quantity = v),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(lang.tr('cpTotal'),
                        style: TextStyle(
                            color: p.muted,
                            fontSize: 11,
                            fontWeight: FontWeight.w800,
                            letterSpacing: 1)),
                    Text(money(_total),
                        style: TextStyle(
                            color: p.accent,
                            fontSize: 20,
                            fontWeight: FontWeight.w900)),
                  ],
                ),
              ),
              FilledButton(
                onPressed: _submitting ? null : _addToCart,
                child: Text(_submitting
                    ? lang.tr('cpAdding')
                    : lang.tr('cpAddCart')),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
