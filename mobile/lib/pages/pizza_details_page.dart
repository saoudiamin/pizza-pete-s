import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../context/auth_context.dart';
import '../context/lang_context.dart';
import '../services/api.dart';
import '../services/pizza_service.dart';
import '../widgets/common.dart';

class PizzaDetailsPage extends StatefulWidget {
  final int pizzaId;
  const PizzaDetailsPage({super.key, required this.pizzaId});
  @override
  State<PizzaDetailsPage> createState() => _PizzaDetailsPageState();
}

class _PizzaDetailsPageState extends State<PizzaDetailsPage> {
  late Future<Map<String, dynamic>> future;
  int? sizeId, doughId;
  int quantity = 1;
  final Map<int, String> actions = {};
  @override
  void initState() {
    super.initState();
    future = PizzaService.details(widget.pizzaId);
  }

  double price(Map<String, dynamic> p) {
    final sizes = List<Map<String, dynamic>>.from(p['sizes'] ?? []);
    final doughs = List<Map<String, dynamic>>.from(p['doughs'] ?? []);
    final toppings = List<Map<String, dynamic>>.from(
      p['availableToppings'] ?? [],
    );
    final size = sizes.firstWhere(
      (x) => x['id'] == sizeId,
      orElse: () => {'coefficient': 1},
    );
    final dough = doughs.firstWhere(
      (x) => x['id'] == doughId,
      orElse: () => {'supplement': 0},
    );
    var result =
        ((p['basePrice'] as num?) ?? 0).toDouble() *
            ((size['coefficient'] as num?) ?? 1).toDouble() +
        ((dough['supplement'] as num?) ?? 0).toDouble();
    for (final entry in actions.entries.where((e) => e.value == 'ADD')) {
      result +=
          ((toppings.firstWhere(
                        (t) => t['id'] == entry.key,
                        orElse: () => {'price': 0},
                      )['price']
                      as num?) ??
                  0)
              .toDouble();
    }
    return result;
  }

  @override
  Widget build(BuildContext context) {
    final l = context.watch<LangContext>();
    return PageShell(
      title: l.tr('details'),
      child: FutureBuilder(
        future: future,
        builder: (c, s) {
          if (s.hasError) {
            return Center(child: errorText(context, s.error!));
          }
          if (!s.hasData) {
            return loading();
          }
          final p = s.data!;
          final sizes = List<Map<String, dynamic>>.from(p['sizes'] ?? []);
          final doughs = List<Map<String, dynamic>>.from(p['doughs'] ?? []);
          final base = List<Map<String, dynamic>>.from(
            p['defaultToppings'] ?? [],
          );
          final all = List<Map<String, dynamic>>.from(
            p['availableToppings'] ?? [],
          );
          sizeId ??=
              (sizes.firstWhere(
                        (x) => '${x['name']}'.toLowerCase().contains('moyenne'),
                        orElse: () => sizes.first,
                      )['id']
                      as num)
                  .toInt();
          doughId ??= (doughs.first['id'] as num).toInt();
          return ListView(
            padding: const EdgeInsets.all(16),
            children: [
              pizzaImage(p),
              Text(
                '${p['name']}',
                style: Theme.of(context).textTheme.headlineSmall,
              ),
              Text('${p['description'] ?? ''}'),
              Text(l.tr('size')),
              RadioGroup<int>(
                groupValue: sizeId,
                onChanged: (v) => setState(() => sizeId = v),
                child: Column(
                  children: [
                    for (final x in sizes)
                      RadioListTile<int>(
                        title: Text('${x['name']}'),
                        value: (x['id'] as num).toInt(),
                      ),
                  ],
                ),
              ),
              Text(l.tr('dough')),
              RadioGroup<int>(
                groupValue: doughId,
                onChanged: (v) => setState(() => doughId = v),
                child: Column(
                  children: [
                    for (final x in doughs.where(
                      (x) => x['available'] != false,
                    ))
                      RadioListTile<int>(
                        title: Text('${x['name']} +${x['supplement']}'),
                        value: (x['id'] as num).toInt(),
                      ),
                  ],
                ),
              ),
              Text(l.tr('toppings')),
              for (final x in base)
                CheckboxListTile(
                  title: Text('${x['name']}'),
                  value: actions[(x['id'] as num).toInt()] != 'REMOVE',
                  onChanged: (_) => setState(
                    () => actions[(x['id'] as num).toInt()] =
                        actions[(x['id'] as num).toInt()] == 'REMOVE'
                        ? ''
                        : 'REMOVE',
                  ),
                ),
              for (final x in all.where(
                (t) => !base.any((b) => b['id'] == t['id']),
              ))
                CheckboxListTile(
                  title: Text('${x['name']} +${x['price']}'),
                  value: actions[(x['id'] as num).toInt()] == 'ADD',
                  onChanged: (v) => setState(
                    () => actions[(x['id'] as num).toInt()] = v == true
                        ? 'ADD'
                        : '',
                  ),
                ),
              Row(
                children: [
                  IconButton(
                    onPressed: quantity > 1
                        ? () => setState(() => quantity--)
                        : null,
                    icon: const Icon(Icons.remove),
                  ),
                  Text('$quantity'),
                  IconButton(
                    onPressed: () => setState(() => quantity++),
                    icon: const Icon(Icons.add),
                  ),
                  const Spacer(),
                  Text('${price(p).toStringAsFixed(2)} DT'),
                ],
              ),
              FilledButton(
                onPressed: () async {
                  try {
                    final u = context.read<AuthContext>().user;
                    if (u == null) {
                      if (context.mounted) {
                        Navigator.pushNamed(context, '/login');
                      }
                      return;
                    }
                    await Api.post('/cart/add', {
                      'userId': u['id'],
                      'pizzaId': p['id'],
                      'sizeId': sizeId,
                      'doughId': doughId,
                      'quantity': quantity,
                      'toppings': actions.entries
                          .where((e) => e.value.isNotEmpty)
                          .map((e) => {'toppingId': e.key, 'action': e.value})
                          .toList(),
                    });
                    if (context.mounted) {
                      ScaffoldMessenger.of(context)
                          .showSnackBar(SnackBar(content: Text(l.tr('add'))));
                    }
                  } catch (e) {
                    if (context.mounted) {
                      ScaffoldMessenger.of(
                        context,
                      ).showSnackBar(SnackBar(content: errorText(context, e)));
                    }
                  }
                },
                child: Text(
                  '${l.tr('add')} · ${(price(p) * quantity).toStringAsFixed(2)} DT',
                ),
              ),
            ],
          );
        },
      ),
    );
  }
}
