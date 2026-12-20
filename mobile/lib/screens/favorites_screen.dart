import 'package:flutter/material.dart';
import '../services/favorite_service.dart';
import '../widgets/favorite_button.dart';

class FavoritesScreen extends StatefulWidget {
  const FavoritesScreen({super.key});

  @override
  State<FavoritesScreen> createState() => _FavoritesScreenState();
}

class _FavoritesScreenState extends State<FavoritesScreen> {
  final FavoriteService _service = FavoriteService();
  List<int> _ids = [];

  @override
  void initState() {
    super.initState();
    _loadFavorites();
  }

  Future<void> _loadFavorites() async {
    final ids = await _service.getFavoriteIds();
    if (mounted) setState(() => _ids = ids.toList());
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Mes favoris')),
      body: _ids.isEmpty
          ? const Center(child: Text('Aucune pizza en favori pour l\'instant.'))
          : ListView.builder(
              itemCount: _ids.length,
              itemBuilder: (context, i) {
                final pizzaId = _ids[i];
                return ListTile(
                  leading: const Icon(Icons.local_pizza),
                  title: Text('Pizza #$pizzaId'),
                  trailing: FavoriteButton(
                    pizzaId: pizzaId,
                    onChanged: _loadFavorites,
                  ),
                );
              },
            ),
    );
  }
}
