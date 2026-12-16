import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../context/lang_context.dart';
import '../services/pizza_service.dart';
import '../widgets/common.dart';

class MenuPage extends StatefulWidget {
  const MenuPage({super.key});
  @override
  State<MenuPage> createState() => _MenuPageState();
}

class _MenuPageState extends State<MenuPage> {
  late Future<List<Map<String, dynamic>>> future;
  final search = TextEditingController();
  @override
  void initState() {
    super.initState();
    future = PizzaService.all();
  }

  @override
  Widget build(BuildContext context) {
    final l = context.watch<LangContext>();
    return Scaffold(
      appBar: AppBar(title: Text(l.tr('menu'))),
      body: FutureBuilder(
        future: future,
        builder: (context, s) {
          if (s.hasError) {
            return Center(child: errorText(context, s.error!));
          }
          if (!s.hasData) {
            return loading();
          }
          final q = search.text.toLowerCase();
          final pizzas = s.data!
              .where(
                (p) =>
                    p['available'] == true &&
                    '${p['name']}'.toLowerCase().contains(q),
              )
              .toList();
          return Column(
            children: [
              Padding(
                padding: const EdgeInsets.all(12),
                child: TextField(
                  controller: search,
                  decoration: InputDecoration(
                    prefixIcon: const Icon(Icons.search),
                    labelText: l.tr('search'),
                  ),
                  onChanged: (_) => setState(() {}),
                ),
              ),
              Expanded(
                child: LayoutBuilder(
                  builder: (context, constraints) {
                    if (constraints.maxWidth > 700) {
                      return GridView.builder(
                        padding: const EdgeInsets.all(12),
                        itemCount: pizzas.length,
                        gridDelegate:
                            const SliverGridDelegateWithMaxCrossAxisExtent(
                              maxCrossAxisExtent: 360,
                              mainAxisExtent: 360,
                            ),
                        itemBuilder: (context, index) => _pizzaCard(
                          context,
                          pizzas[index],
                          l.tr('details'),
                        ),
                      );
                    }
                    return ListView.builder(
                      itemCount: pizzas.length,
                      itemBuilder: (context, index) => _pizzaCard(
                        context,
                        pizzas[index],
                        l.tr('details'),
                      ),
                    );
                  },
                ),
              ),
            ],
          );
        },
      ),
    );
  }

  Widget _pizzaCard(
    BuildContext context,
    Map<String, dynamic> pizza,
    String detailsLabel,
  ) =>
      Card(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            pizzaImage(pizza),
            ListTile(
              title: Text('${pizza['name']}'),
              subtitle: Text(
                '${pizza['description'] ?? ''}\n${pizza['basePrice']} DT',
              ),
              trailing: IconButton(
                icon: const Icon(Icons.info_outline),
                onPressed: () => Navigator.pushNamed(
                  context,
                  '/details',
                  arguments: pizza['id'],
                ),
              ),
            ),
            TextButton(
              onPressed: () => Navigator.pushNamed(
                context,
                '/details',
                arguments: pizza['id'],
              ),
              child: Text(detailsLabel),
            ),
          ],
        ),
      );
}
