import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../context/lang_context.dart';
import '../services/api.dart';

String imageFor(Map<String, dynamic> pizza) {
  final url = '${pizza['imageUrl'] ?? ''}';
  if (url.isNotEmpty) {
    return url.startsWith('http')
        ? url
        : '${apiBase.replaceFirst('/api', '')}$url';
  }
  final name = '${pizza['name'] ?? ''}'
      .toLowerCase()
      .replaceAll('é', 'e')
      .replaceAll('è', 'e')
      .replaceAll('ê', 'e')
      .replaceAll('à', 'a')
      .replaceAll('â', 'a')
      .replaceAll('î', 'i')
      .replaceAll('ï', 'i')
      .replaceAll('ô', 'o')
      .replaceAll('ù', 'u')
      .replaceAll('û', 'u')
      .replaceAll('ç', 'c');
  final slug = name
      .replaceAll(RegExp(r'[^a-z0-9]+'), '-')
      .replaceAll(RegExp(r'^-|-$'), '');
  return 'assets/images/pizza/$slug.png';
}

Widget pizzaImage(Map<String, dynamic> pizza) {
  final url = imageFor(pizza);
  return ClipRRect(
    borderRadius: const BorderRadius.vertical(top: Radius.circular(12)),
    child: SizedBox(
      height: 160,
      width: double.infinity,
      child: url.startsWith('http')
          ? Image.network(
              url,
              fit: BoxFit.cover,
              errorBuilder: (_, _, _) => const SizedBox.expand(
                child: Center(child: Icon(Icons.local_pizza, size: 68)),
              ),
            )
          : Image.asset(
              url,
              fit: BoxFit.cover,
              errorBuilder: (_, _, _) => const SizedBox.expand(
                child: Center(child: Icon(Icons.local_pizza, size: 68)),
              ),
            ),
    ),
  );
}

Widget errorText(BuildContext context, Object e) => Text(
  context.watch<LangContext>().err(e),
  style: TextStyle(color: Theme.of(context).colorScheme.error),
);
Widget loading() => const Center(child: CircularProgressIndicator());

class PageShell extends StatelessWidget {
  final String title;
  final Widget child;
  const PageShell({super.key, required this.title, required this.child});
  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(
      title: Text(title),
      leading: IconButton(
        icon: const Icon(Icons.arrow_back),
        onPressed: () => Navigator.maybePop(context),
      ),
    ),
    body: SafeArea(child: child),
  );
}
