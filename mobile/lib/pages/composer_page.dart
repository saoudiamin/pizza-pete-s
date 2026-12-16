import 'dart:math';

import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../context/auth_context.dart';
import '../context/lang_context.dart';
import '../services/api.dart';
import '../services/pizza_service.dart';
import '../widgets/common.dart';

class ComposerPage extends StatefulWidget {
  const ComposerPage({super.key});
  @override
  State<ComposerPage> createState() => _ComposerPageState();
}

class _ComposerPageState extends State<ComposerPage> {
  late Future<List<dynamic>> future;
  Map<String, dynamic>? chosen;
  int? sizeId, doughId;
  int quantity = 1;
  final Map<int, String> actions = {};
  @override
  void initState() {
    super.initState();
    future = Future.wait([
      PizzaService.all(),
      PizzaService.sizes(),
      PizzaService.doughs(),
      PizzaService.toppings(),
    ]);
  }

  @override
  Widget build(BuildContext context) {
    final l = context.watch<LangContext>();
    return PageShell(
      title: l.tr('composer'),
      child: FutureBuilder(
        future: future,
        builder: (c, s) {
          if (s.hasError) {
            return Center(child: errorText(context, s.error!));
          }
          if (!s.hasData) {
            return loading();
          }
          final pizzas = List<Map<String, dynamic>>.from(s.data![0])
              .where((x) => x['available'] == true)
              .toList();
          final sizes = List<Map<String, dynamic>>.from(s.data![1]);
          final doughs = List<Map<String, dynamic>>.from(s.data![2])
              .where((x) => x['available'] != false)
              .toList();
          final toppings = List<Map<String, dynamic>>.from(s.data![3])
              .where((x) => x['available'] != false)
              .toList();
          chosen ??= pizzas.firstOrNull;
          if (chosen == null || sizes.isEmpty || doughs.isEmpty) {
            return const SizedBox.shrink();
          }
          sizeId ??=
              (sizes.firstWhere(
                        (x) => '${x['name']}'.toLowerCase().contains('moyenne'),
                        orElse: () => sizes.first,
                      )['id']
                      as num)
                  .toInt();
          doughId ??= (doughs.first['id'] as num).toInt();
          final seen = <String>{};
          final unique = toppings
              .where((x) => seen.add('${x['name']}'.toLowerCase()))
              .toList();
          final base = List<Map<String, dynamic>>.from(
            chosen!['defaultToppings'] ?? [],
          );
          var total =
              ((chosen!['basePrice'] as num?) ?? 0).toDouble() *
                  (((sizes.firstWhere((x) => x['id'] == sizeId)['coefficient']
                              as num?) ??
                          1)
                      .toDouble()) +
              (((doughs.firstWhere((x) => x['id'] == doughId)['supplement']
                          as num?) ??
                      0)
                  .toDouble());
          for (final entry in actions.entries.where((e) => e.value == 'ADD')) {
            total +=
                ((unique.firstWhere(
                          (t) => (t['id'] as num).toInt() == entry.key,
                          orElse: () => {'price': 0},
                        )['price']
                        as num)
                    .toDouble());
          }
          return ListView(
            padding: const EdgeInsets.all(16),
            children: [
              DropdownButtonFormField<Map<String, dynamic>>(
                initialValue: chosen,
                items: pizzas
                    .map(
                      (x) => DropdownMenuItem(
                        value: x,
                        child: Text('${x['name']}'),
                      ),
                    )
                    .toList(),
                onChanged: (x) => setState(() => chosen = x),
                decoration: InputDecoration(labelText: l.tr('menu')),
              ),
              TextButton.icon(
                onPressed: () => setState(
                  () => chosen = pizzas[Random().nextInt(pizzas.length)],
                ),
                icon: const Icon(Icons.casino),
                label: Text(l.tr('surprise')),
              ),
              DropdownButtonFormField<int>(
                initialValue: sizeId,
                items: sizes
                    .map(
                      (x) => DropdownMenuItem(
                        value: (x['id'] as num).toInt(),
                        child: Text('${x['name']}'),
                      ),
                    )
                    .toList(),
                onChanged: (x) => setState(() => sizeId = x),
                decoration: InputDecoration(labelText: l.tr('size')),
              ),
              DropdownButtonFormField<int>(
                initialValue: doughId,
                items: doughs
                    .map(
                      (x) => DropdownMenuItem(
                        value: (x['id'] as num).toInt(),
                        child: Text('${x['name']}'),
                      ),
                    )
                    .toList(),
                onChanged: (x) => setState(() => doughId = x),
                decoration: InputDecoration(labelText: l.tr('dough')),
              ),
              Text(l.tr('toppings')),
              for (final t in unique)
                CheckboxListTile(
                  title: Text('${t['name']} +${t['price']}'),
                  subtitle: Text(
                    base.any(
                          (x) =>
                              '${x['name']}'.toLowerCase() ==
                              '${t['name']}'.toLowerCase(),
                        )
                        ? l.tr('included')
                        : '',
                  ),
                  value:
                      actions[(t['id'] as num).toInt()] == 'ADD' ||
                      (base.any(
                            (x) =>
                                '${x['name']}'.toLowerCase() ==
                                '${t['name']}'.toLowerCase(),
                          ) &&
                          actions[(t['id'] as num).toInt()] != 'REMOVE'),
                  onChanged: (v) => setState(() {
                    final id = (t['id'] as num).toInt();
                    final included = base.any(
                      (x) =>
                          '${x['name']}'.toLowerCase() ==
                          '${t['name']}'.toLowerCase(),
                    );
                    actions[id] = v == true
                        ? (included ? '' : 'ADD')
                        : (included ? 'REMOVE' : '');
                  }),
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
                  Text('${total.toStringAsFixed(2)} DT'),
                ],
              ),
              FilledButton(
                onPressed: () async {
                  final user = context.read<AuthContext>().user;
                  if (user == null) {
                    if (context.mounted) {
                      Navigator.pushNamed(context, '/login');
                    }
                    return;
                  }
                  try {
                    await Api.post('/cart/add', {
                      'userId': user['id'],
                      'pizzaId': chosen!['id'],
                      'sizeId': sizeId,
                      'doughId': doughId,
                      'quantity': quantity,
                      'toppings': actions.entries
                          .where((e) => e.value.isNotEmpty)
                          .map((e) => {'toppingId': e.key, 'action': e.value})
                          .toList(),
                    });
                  } catch (e) {
                    if (context.mounted) {
                      ScaffoldMessenger.of(
                        context,
                      ).showSnackBar(SnackBar(content: errorText(context, e)));
                    }
                  }
                },
                child: Text(l.tr('add')),
              ),
            ],
          );
        },
      ),
    );
  }
}
