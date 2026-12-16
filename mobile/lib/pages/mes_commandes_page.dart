import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../context/auth_context.dart';
import '../context/lang_context.dart';
import '../services/order_service.dart';
import '../widgets/common.dart';

class MesCommandesPage extends StatefulWidget {
  const MesCommandesPage({super.key});
  @override
  State<MesCommandesPage> createState() => _MesCommandesPageState();
}

class _MesCommandesPageState extends State<MesCommandesPage> {
  late Future<List<dynamic>> future;
  String? status;
  @override
  void initState() {
    super.initState();
    future = OrderService.all();
  }

  void reload() => setState(() => future = OrderService.all(status: status));
  @override
  Widget build(BuildContext context) {
    final l = context.watch<LangContext>();
    if (!context.watch<AuthContext>().loggedIn) {
      return PageShell(
        title: l.tr('orders'),
        child: Center(child: Text(l.tr('ctLoginFirst'))),
      );
    }
    return PageShell(
      title: l.tr('orders'),
      child: FutureBuilder(
        future: future,
        builder: (c, s) {
          if (s.hasError) {
            return Center(child: errorText(context, s.error!));
          }
          if (!s.hasData) {
            return loading();
          }
          final orders = s.data!;
          return ListView(
            padding: const EdgeInsets.all(12),
            children: [
              DropdownButton<String?>(
                value: status,
                items: [
                  DropdownMenuItem<String?>(
                    value: null,
                    child: Text(l.tr('status')),
                  ),
                  for (final x in [
                    'PENDING',
                    'PREPARING',
                    'OUT_FOR_DELIVERY',
                    'DELIVERED',
                    'CANCELLED',
                    'IN_CART',
                  ])
                    DropdownMenuItem<String?>(value: x, child: Text(x)),
                ],
                onChanged: (v) {
                  status = v;
                  reload();
                },
              ),
              if (orders.isEmpty) Text(l.tr('ordersEmpty')),
              for (final raw in orders)
                _orderCard(context, Map<String, dynamic>.from(raw), l),
            ],
          );
        },
      ),
    );
  }

  Widget _orderCard(
    BuildContext context,
    Map<String, dynamic> o,
    LangContext l,
  ) {
    final code = '${o['orderCode']}';
    return Card(
      child: ExpansionTile(
        title: Text(code),
        subtitle: Text('${o['status']} · ${o['total']} DT'),
        trailing: IconButton(
          onPressed: () async {
            await OrderService.favorite(code);
            reload();
          },
          icon: Icon(
            o['favorite'] == true ? Icons.favorite : Icons.favorite_border,
          ),
        ),
        children: [
          for (final it in List<Map<String, dynamic>>.from(o['items'] ?? []))
            ListTile(
              title: Text('${it['productName']}'),
              subtitle: Text('×${it['quantity']}'),
            ),
          Wrap(
            children: [
              TextButton(
                onPressed: () async {
                  final current = await OrderService.status(code);
                  if (context.mounted) {
                    showDialog(
                      context: context,
                      builder: (_) => AlertDialog(
                        content: Text('${current['status'] ?? o['status']}'),
                      ),
                    );
                  }
                },
                child: Text(l.tr('status')),
              ),
              TextButton(
                onPressed: () async {
                  await OrderService.reorder(code);
                },
                child: Text(l.tr('reorder')),
              ),
              if (o['status'] == 'PENDING')
                TextButton(
                  onPressed: () async {
                    await OrderService.cancel(code);
                    reload();
                  },
                  child: Text(l.tr('cancel')),
                ),
            ],
          ),
        ],
      ),
    );
  }
}
