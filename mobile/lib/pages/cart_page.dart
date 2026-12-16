import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../context/auth_context.dart';
import '../context/lang_context.dart';
import '../services/cart_service.dart';
import '../widgets/common.dart';

class CartPage extends StatefulWidget {
  const CartPage({super.key});
  @override
  State<CartPage> createState() => _CartPageState();
}

class _CartPageState extends State<CartPage> {
  Future<dynamic>? future;
  final name = TextEditingController(),
      phone = TextEditingController(),
      notes = TextEditingController();
  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    final u = context.watch<AuthContext>().user;
    if (u != null) {
      name.text = '${u['prenom'] ?? ''} ${u['nom'] ?? ''}'.trim();
      phone.text = '${u['telephone'] ?? ''}';
      future ??= CartService.get((u['id'] as num).toInt());
    }
  }

  void refresh() {
    final u = context.read<AuthContext>().user;
    if (u != null) {
      setState(() => future = CartService.get((u['id'] as num).toInt()));
    }
  }

  @override
  Widget build(BuildContext context) {
    final l = context.watch<LangContext>();
    final u = context.watch<AuthContext>().user;
    if (u == null) {
      return PageShell(
        title: l.tr('cart'),
        child: Center(
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(l.tr('ctLoginFirst')),
              FilledButton(
                onPressed: () => Navigator.pushNamed(context, '/login'),
                child: Text(l.tr('login')),
              ),
            ],
          ),
        ),
      );
    }
    return PageShell(
      title: l.tr('cart'),
      child: FutureBuilder(
        future: future,
        builder: (c, s) {
          if (s.hasError) {
            return Center(child: errorText(context, s.error!));
          }
          if (!s.hasData) {
            return loading();
          }
          final cart = Map<String, dynamic>.from(s.data as Map);
          final items = List<Map<String, dynamic>>.from(cart['items'] ?? []);
          final total = (cart['total'] as num? ?? 0).toDouble();
          if (items.isEmpty) {
            return Center(child: Text(l.tr('empty')));
          }
          return ListView(
            padding: const EdgeInsets.all(16),
            children: [
              for (final it in items)
                Card(
                  child: ListTile(
                    title: Text(
                      '${it['productName'] ?? it['name'] ?? 'Pizza'}',
                    ),
                    subtitle: Text('${it['unitPrice'] ?? 0} DT'),
                    trailing: Wrap(
                      children: [
                        IconButton(
                          onPressed: () => CartService.update(
                            (u['id'] as num).toInt(),
                            (it['id'] as num).toInt(),
                            ((it['quantity'] as num).toInt() - 1).clamp(1, 999),
                          ).then((_) => refresh()),
                          icon: const Icon(Icons.remove),
                        ),
                        Text('${it['quantity'] ?? 1}'),
                        IconButton(
                          onPressed: () => CartService.update(
                            (u['id'] as num).toInt(),
                            (it['id'] as num).toInt(),
                            (it['quantity'] as num).toInt() + 1,
                          ).then((_) => refresh()),
                          icon: const Icon(Icons.add),
                        ),
                        IconButton(
                          onPressed: () => CartService.remove(
                            (u['id'] as num).toInt(),
                            (it['id'] as num).toInt(),
                          ).then((_) => refresh()),
                          icon: const Icon(Icons.delete),
                        ),
                      ],
                    ),
                  ),
                ),
              Text(l.tr('pickup')),
              TextField(
                controller: name,
                decoration: InputDecoration(labelText: l.tr('name')),
              ),
              TextField(
                controller: phone,
                keyboardType: TextInputType.phone,
                decoration: InputDecoration(labelText: l.tr('phone')),
              ),
              TextField(
                controller: notes,
                decoration: InputDecoration(labelText: l.tr('notes')),
              ),
              Text('${l.tr('total')}: ${total.toStringAsFixed(2)} DT'),
              FilledButton(
                onPressed: () async {
                  final parts = name.text.trim().split(RegExp(r'\s+'));
                  final validName =
                      parts.length >= 2 &&
                      parts.every(
                        (part) => RegExp(
                          r"^[\p{L}]+(?:['’-][\p{L}]+)*$",
                          unicode: true,
                        ).hasMatch(part),
                      );
                  if (!validName || !RegExp(r'^\d{8}$').hasMatch(phone.text)) {
                    ScaffoldMessenger.of(context).showSnackBar(
                      SnackBar(
                        content: Text(
                          l.tr(!validName ? 'ctNameReq' : 'ctPhoneReq'),
                        ),
                      ),
                    );
                    return;
                  }
                  try {
                    await CartService.checkout((u['id'] as num).toInt(), {
                      'pickupMode': 'PICKUP',
                      'customerName': name.text.trim(),
                      'customerPhone': phone.text,
                      'notes': notes.text,
                    });
                    refresh();
                  } catch (e) {
                    if (context.mounted) {
                      ScaffoldMessenger.of(
                        context,
                      ).showSnackBar(SnackBar(content: errorText(context, e)));
                    }
                  }
                },
                child: Text(l.tr('checkout')),
              ),
            ],
          );
        },
      ),
    );
  }
}
