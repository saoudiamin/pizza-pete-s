import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../context/auth_context.dart';
import '../context/cart_context.dart';
import '../context/lang_context.dart';
import '../models/order.dart';
import '../navigation.dart';
import '../services/order_service.dart';
import '../theme/app_theme.dart';
import '../widgets/common.dart';

class MesCommandesPage extends StatefulWidget {
  final Navigate go;
  const MesCommandesPage({super.key, required this.go});

  @override
  State<MesCommandesPage> createState() => _MesCommandesPageState();
}

class _MesCommandesPageState extends State<MesCommandesPage> {
  List<Order> _orders = [];
  bool _loading = true;
  String? _error;
  String? _info;
  bool _onlyFavorites = false;
  String? _selectedCode;
  final _search = TextEditingController();

  /// Codes des commandes dont le suivi est ouvert -> statut relu sur le serveur.
  final Map<String, String> _tracking = {};
  final Set<String> _trackingLoading = {};

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    _search.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    final lang = context.read<LangContext>();
    final auth = context.read<AuthContext>();
    if (!auth.isLoggedIn) {
      setState(() => _loading = false);
      return;
    }
    try {
      final list = await OrderService.list();
      if (!mounted) return;
      setState(() {
        _orders = list;
        _error = null;
      });
    } catch (e) {
      if (mounted) setState(() => _error = lang.err(e));
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  Future<void> _toggleFavorite(Order order) async {
    final lang = context.read<LangContext>();
    try {
      final updated = await OrderService.toggleFavorite(order.orderCode);
      if (!mounted) return;
      setState(() {
        _orders = [
          for (final o in _orders) o.orderCode == order.orderCode ? updated : o,
        ];
      });
    } catch (_) {
      if (mounted) setState(() => _error = lang.tr('errFavorite'));
    }
  }

  Future<void> _reorder(String code) async {
    final lang = context.read<LangContext>();
    final cart = context.read<CartContext>();
    setState(() => _error = null);
    try {
      await OrderService.reorder(code);
      await cart.refresh();
      if (!mounted) return;
      widget.go(AppPage.cart);
    } catch (_) {
      if (mounted) setState(() => _error = lang.tr('errReorder'));
    }
  }

  void _reorderFavorite() {
    final lang = context.read<LangContext>();
    final favs = _orders.where((o) => o.favorite).toList();
    setState(() => _info = null);
    if (favs.isEmpty) {
      setState(() => _info = lang.tr('mcFavHint'));
      return;
    }
    final target = favs.firstWhere(
      (o) => o.orderCode == _selectedCode,
      orElse: () => favs.first,
    );
    _reorder(target.orderCode);
  }

  /// Ouvre ou ferme le suivi, et relit le statut réel sur le serveur.
  Future<void> _toggleTracking(Order order) async {
    final code = order.orderCode;
    if (_tracking.containsKey(code)) {
      setState(() => _tracking.remove(code));
      return;
    }
    setState(() {
      _tracking[code] = order.status;
      _trackingLoading.add(code);
    });
    try {
      final fresh = await OrderService.status(code);
      if (!mounted) return;
      if (fresh.isNotEmpty && _tracking.containsKey(code)) {
        setState(() => _tracking[code] = fresh);
      }
    } catch (_) {
      // on garde le statut déjà connu
    } finally {
      if (mounted) setState(() => _trackingLoading.remove(code));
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
            eyebrow: lang.tr('mcEyebrow'),
            title: lang.tr('mcTitle'),
          ),
          PpCard(
            child: Column(
              children: [
                Text(lang.tr('mcLoginHint'),
                    textAlign: TextAlign.center,
                    style: TextStyle(color: p.muted, height: 1.4)),
                const SizedBox(height: 14),
                FilledButton(
                  onPressed: () => widget.go(AppPage.login),
                  child: Text(lang.tr('mcLogin')),
                ),
              ],
            ),
          ),
        ],
      );
    }

    if (_loading) return const LoadingView();

    final favorites = _orders.where((o) => o.favorite).toList();
    final base = _onlyFavorites ? favorites : _orders;
    final q = _search.text.trim().toUpperCase();
    final shown =
        base.where((o) => o.orderCode.toUpperCase().contains(q)).toList();

    return RefreshIndicator(
      color: p.accent,
      onRefresh: _load,
      child: ListView(
        padding: const EdgeInsets.fromLTRB(16, 20, 16, 24),
        children: [
          PageHeader(
            eyebrow: lang.tr('mcEyebrow'),
            title: lang.tr('mcTitle'),
            subtitle: lang.tr('mcSubtitle'),
          ),
          OutlinedButton.icon(
            onPressed: _reorderFavorite,
            icon: const Icon(Icons.refresh, size: 18),
            label: Text(lang.tr('mcReorderFave')),
          ),
          const SizedBox(height: 14),
          Wrap(
            spacing: 8,
            children: [
              ChoiceChip(
                label: Text(lang.tr('mcAll', {'n': _orders.length})),
                selected: !_onlyFavorites,
                onSelected: (_) => setState(() => _onlyFavorites = false),
              ),
              ChoiceChip(
                label: Text(lang.tr('mcFav', {'n': favorites.length})),
                selected: _onlyFavorites,
                onSelected: (_) => setState(() => _onlyFavorites = true),
              ),
            ],
          ),
          const SizedBox(height: 12),
          TextField(
            controller: _search,
            onChanged: (_) => setState(() {}),
            decoration: InputDecoration(
              hintText: lang.tr('search'),
              prefixIcon: const Icon(Icons.search),
            ),
          ),
          const SizedBox(height: 14),
          if (_info != null) NoticeBanner(ok: true, text: _info!),
          if (_error != null) NoticeBanner(ok: false, text: _error!),
          if (shown.isEmpty)
            EmptyState(
              emoji: '🧾',
              text: _onlyFavorites ? lang.tr('mcNoFav') : lang.tr('mcNone'),
            )
          else
            for (final order in shown)
              Padding(
                padding: const EdgeInsets.only(bottom: 12),
                child: _OrderCard(
                  order: order,
                  selected: _selectedCode == order.orderCode,
                  trackingStatus: _tracking[order.orderCode],
                  trackingLoading: _trackingLoading.contains(order.orderCode),
                  onSelect: () => setState(() => _selectedCode = order.orderCode),
                  onFavorite: () => _toggleFavorite(order),
                  onReorder: () => _reorder(order.orderCode),
                  onTrack: () => _toggleTracking(order),
                ),
              ),
        ],
      ),
    );
  }
}

class _OrderCard extends StatelessWidget {
  final Order order;
  final bool selected;
  final String? trackingStatus;
  final bool trackingLoading;
  final VoidCallback onSelect;
  final VoidCallback onFavorite;
  final VoidCallback onReorder;
  final VoidCallback onTrack;

  const _OrderCard({
    required this.order,
    required this.selected,
    required this.trackingStatus,
    required this.trackingLoading,
    required this.onSelect,
    required this.onFavorite,
    required this.onReorder,
    required this.onTrack,
  });

  @override
  Widget build(BuildContext context) {
    final lang = context.watch<LangContext>();
    final p = Pal.of(context);
    final date = order.date;
    final tracking = trackingStatus != null;
    final cancelled = order.status == 'CANCELLED';

    return PpCard(
      selected: selected,
      onTap: onSelect,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(order.orderCode,
                        style: TextStyle(
                            color: p.ink,
                            fontWeight: FontWeight.w900,
                            fontSize: 16)),
                    const SizedBox(height: 2),
                    Text(
                      date != null ? formatDate(date) : lang.tr('mcRecent'),
                      style: TextStyle(color: p.muted, fontSize: 12),
                    ),
                  ],
                ),
              ),
              Pill(
                text: lang.status(order.status),
                icon: Icons.schedule,
                danger: cancelled,
              ),
              IconButton(
                tooltip:
                    order.favorite ? lang.tr('mcUnfav') : lang.tr('mcFavAdd'),
                onPressed: onFavorite,
                icon: Icon(
                  order.favorite ? Icons.favorite : Icons.favorite_border,
                  color: order.favorite ? p.accent : p.muted,
                ),
              ),
            ],
          ),
          const SizedBox(height: 6),
          for (final item in order.items)
            Padding(
              padding: const EdgeInsets.symmetric(vertical: 3),
              child: Row(
                children: [
                  Expanded(
                    child: Text.rich(
                      TextSpan(
                        children: [
                          TextSpan(
                            text: '${item.quantity}x ${lang.nm(item.productName)}',
                            style: const TextStyle(fontWeight: FontWeight.w700),
                          ),
                          if (!item.available &&
                              !item.productName
                                  .toLowerCase()
                                  .contains('indisponible'))
                            TextSpan(text: ' ${lang.tr('mcUnavail')}'),
                        ],
                      ),
                      style: TextStyle(
                        color: item.available ? p.ink : p.muted,
                        decoration:
                            item.available ? null : TextDecoration.lineThrough,
                        fontSize: 14,
                      ),
                    ),
                  ),
                  Text(
                    money(item.lineTotal),
                    style: TextStyle(
                      color: item.available ? p.ink : p.muted,
                      decoration:
                          item.available ? null : TextDecoration.lineThrough,
                      fontSize: 14,
                    ),
                  ),
                ],
              ),
            ),
          if (tracking) ...[
            const SizedBox(height: 8),
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(
                color: p.accentSoft,
                borderRadius: BorderRadius.circular(12),
              ),
              child: Row(
                children: [
                  Expanded(
                    child: Text.rich(
                      TextSpan(
                        children: [
                          TextSpan(text: '${lang.tr('mcStatusNow')} '),
                          TextSpan(
                            text: lang.status(trackingStatus!),
                            style: const TextStyle(fontWeight: FontWeight.w900),
                          ),
                        ],
                      ),
                      style: TextStyle(color: p.ink, fontSize: 13),
                    ),
                  ),
                  if (trackingLoading)
                    const SizedBox(
                      width: 14,
                      height: 14,
                      child: CircularProgressIndicator(strokeWidth: 2),
                    )
                  else
                    Text(lang.tr('mcRef', {'code': order.orderCode}),
                        style: TextStyle(color: p.muted, fontSize: 11)),
                ],
              ),
            ),
          ],
          const SizedBox(height: 10),
          const Divider(),
          const SizedBox(height: 10),
          Row(
            children: [
              Text(money(order.availableTotal),
                  style: TextStyle(
                      color: p.accent,
                      fontWeight: FontWeight.w900,
                      fontSize: 18)),
              const Spacer(),
              TextButton(onPressed: onReorder, child: Text(lang.tr('mcReorder'))),
              const SizedBox(width: 4),
              OutlinedButton(
                onPressed: onTrack,
                child: Text(tracking ? lang.tr('mcClose') : lang.tr('mcTrack')),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
