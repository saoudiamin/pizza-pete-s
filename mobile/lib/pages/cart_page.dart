import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:provider/provider.dart';
import '../context/auth_context.dart';
import '../context/cart_context.dart';
import '../context/lang_context.dart';
import '../models/order.dart';
import '../navigation.dart';
import '../theme/app_theme.dart';
import '../widgets/common.dart';
import '../widgets/form_fields.dart';

class CartPage extends StatefulWidget {
  final Navigate go;
  const CartPage({super.key, required this.go});

  @override
  State<CartPage> createState() => _CartPageState();
}

class _CartPageState extends State<CartPage> {
  final _name = TextEditingController();
  final _phone = TextEditingController();
  final _notes = TextEditingController();
  String? _formError;
  String? _actionError;
  bool _submitting = false;
  bool _busyItem = false;

  @override
  void initState() {
    super.initState();
    final user = context.read<AuthContext>().user;
    if (user != null) {
      _name.text = user.fullName;
      final digits = user.telephone.replaceAll(RegExp(r'\D'), '');
      if (digits.length >= 8) _phone.text = digits.substring(digits.length - 8);
    }
    // Panier à jour à l'ouverture de l'écran.
    context.read<CartContext>().refresh();
  }

  @override
  void dispose() {
    _name.dispose();
    _phone.dispose();
    _notes.dispose();
    super.dispose();
  }

  Future<void> _changeQty(OrderItem item, int qty, String failKey) async {
    if (_busyItem) return;
    final lang = context.read<LangContext>();
    final cart = context.read<CartContext>();
    setState(() {
      _busyItem = true;
      _actionError = null;
    });
    try {
      await cart.setQuantity(item, qty);
    } catch (e) {
      if (mounted) setState(() => _actionError = _msg(lang, e, failKey));
    } finally {
      if (mounted) setState(() => _busyItem = false);
    }
  }

  Future<void> _remove(OrderItem item) async {
    if (_busyItem) return;
    final lang = context.read<LangContext>();
    final cart = context.read<CartContext>();
    setState(() {
      _busyItem = true;
      _actionError = null;
    });
    try {
      await cart.remove(item);
    } catch (e) {
      if (mounted) setState(() => _actionError = _msg(lang, e, 'ctRemoveErr'));
    } finally {
      if (mounted) setState(() => _busyItem = false);
    }
  }

  String _msg(LangContext lang, Object e, String fallbackKey) {
    final text = lang.err(e);
    return text.isEmpty ? lang.tr(fallbackKey) : text;
  }

  Future<void> _checkout() async {
    if (_submitting) return;
    final lang = context.read<LangContext>();
    final auth = context.read<AuthContext>();
    final cart = context.read<CartContext>();

    if (cart.cart.items.isEmpty) return;
    if (!auth.isLoggedIn) {
      setState(() => _formError = lang.tr('ctNeedLogin'));
      return;
    }

    final name = _name.text.trim().replaceAll(RegExp(r'\s+'), ' ');
    final fullName = RegExp(r"^[\p{L}'-]+(?:\s+[\p{L}'-]+)+$", unicode: true);
    if (!fullName.hasMatch(name)) {
      setState(() => _formError = lang.tr('ctNameReq'));
      return;
    }
    if (!RegExp(r'^\d{8}$').hasMatch(_phone.text)) {
      setState(() => _formError = lang.tr('ctPhoneReq'));
      return;
    }

    setState(() {
      _submitting = true;
      _formError = null;
      _actionError = null;
    });
    try {
      await cart.checkout(
        customerName: name,
        customerPhone: _phone.text,
        notes: _notes.text.trim(),
      );
      if (!mounted) return;
      _notes.clear();
      widget.go(AppPage.orders);
    } catch (e) {
      if (mounted) setState(() => _actionError = _msg(lang, e, 'ctCheckoutErr'));
    } finally {
      if (mounted) setState(() => _submitting = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final lang = context.watch<LangContext>();
    final auth = context.watch<AuthContext>();
    final cart = context.watch<CartContext>().cart;
    final p = Pal.of(context);

    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 20, 16, 24),
      children: [
        PageHeader(
          eyebrow: lang.tr('navCart').toUpperCase(),
          title: lang.tr('ctTitle'),
          subtitle: lang.tr('ctSubtitle'),
        ),
        if (!auth.isLoggedIn)
          PpCard(
            child: Column(
              children: [
                Text(lang.tr('ctLoginBox'),
                    textAlign: TextAlign.center,
                    style: TextStyle(color: p.muted, height: 1.4)),
                const SizedBox(height: 14),
                FilledButton(
                  onPressed: () => widget.go(AppPage.login),
                  child: Text(lang.tr('ctLoginToOrder')),
                ),
              ],
            ),
          )
        else if (cart.items.isEmpty)
          EmptyState(
            emoji: '🛍️',
            text: lang.tr('ctEmpty'),
            actionLabel: lang.tr('ctCompose'),
            onAction: () => widget.go(AppPage.composer),
          )
        else ...[
          if (_actionError != null) NoticeBanner(ok: false, text: _actionError!),
          for (final item in cart.items)
            Padding(
              padding: const EdgeInsets.only(bottom: 10),
              child: _CartItemCard(
                item: item,
                busy: _busyItem,
                onQty: (q) => _changeQty(item, q, 'ctUpdateErr'),
                onDelete: () => _remove(item),
              ),
            ),
          const SizedBox(height: 6),
          _checkoutCard(lang, cart, p),
        ],
      ],
    );
  }

  Widget _checkoutCard(LangContext lang, Order cart, Pal p) {
    return PpCard(
      padding: const EdgeInsets.all(18),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Text(lang.tr('ctPickupTitle'),
              style: TextStyle(
                  color: p.ink,
                  fontWeight: FontWeight.w900,
                  fontSize: 16,
                  letterSpacing: 0.8)),
          const SizedBox(height: 12),
          Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: p.accentSoft,
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: p.accent, width: 1.4),
            ),
            child: Text(lang.tr('ctPickup'),
                style: TextStyle(
                    color: p.accent, fontWeight: FontWeight.w800)),
          ),
          const SizedBox(height: 16),
          if (_formError != null) NoticeBanner(ok: false, text: _formError!),
          PpField(
            controller: _name,
            label: lang.tr('ctName'),
            action: TextInputAction.next,
            formatters: [
              FilteringTextInputFormatter.allow(
                  RegExp(r"[\p{L}\s'-]", unicode: true)),
            ],
            onChanged: (_) => setState(() => _formError = null),
          ),
          PpField(
            controller: _phone,
            label: lang.tr('ctPhone'),
            keyboard: TextInputType.phone,
            action: TextInputAction.next,
            formatters: [
              FilteringTextInputFormatter.digitsOnly,
              LengthLimitingTextInputFormatter(8),
            ],
            onChanged: (_) => setState(() => _formError = null),
          ),
          PpField(
            controller: _notes,
            label: lang.tr('ctNotes'),
            maxLines: 3,
          ),
          const Divider(),
          const SizedBox(height: 10),
          Row(
            children: [
              Expanded(
                child: Text(lang.tr('ctTotalLabel'),
                    style: TextStyle(
                        color: p.muted,
                        fontSize: 12,
                        fontWeight: FontWeight.w800,
                        letterSpacing: 0.8)),
              ),
              Text(money(cart.total),
                  style: TextStyle(
                      color: p.accent,
                      fontSize: 24,
                      fontWeight: FontWeight.w900)),
            ],
          ),
          const SizedBox(height: 14),
          FilledButton(
            onPressed: _submitting ? null : _checkout,
            child: Text(
                _submitting ? lang.tr('ctValidating') : lang.tr('ctValidate')),
          ),
        ],
      ),
    );
  }
}

class _CartItemCard extends StatelessWidget {
  final OrderItem item;
  final bool busy;
  final ValueChanged<int> onQty;
  final VoidCallback onDelete;

  const _CartItemCard({
    required this.item,
    required this.busy,
    required this.onQty,
    required this.onDelete,
  });

  @override
  Widget build(BuildContext context) {
    final lang = context.watch<LangContext>();
    final p = Pal.of(context);
    return PpCard(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(lang.nm(item.productName),
              style: TextStyle(
                  color: p.ink, fontWeight: FontWeight.w800, fontSize: 15)),
          const SizedBox(height: 4),
          Text(
            lang.tr('ctUnitPrice', {'p': item.unitPrice.toStringAsFixed(2)}),
            style: TextStyle(color: p.muted, fontSize: 13),
          ),
          const SizedBox(height: 10),
          Row(
            children: [
              QtyStepper(
                value: item.quantity,
                enabled: !busy,
                onChanged: onQty,
              ),
              const Spacer(),
              Text(money(item.lineTotal),
                  style: TextStyle(
                      color: p.accent,
                      fontWeight: FontWeight.w900,
                      fontSize: 16)),
              IconButton(
                tooltip: lang.tr('ctDelete'),
                onPressed: busy ? null : onDelete,
                icon: Icon(Icons.delete_outline, color: p.danger),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
