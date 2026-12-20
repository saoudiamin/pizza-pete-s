import 'package:flutter/material.dart';
import '../services/favorite_service.dart';

class FavoriteButton extends StatefulWidget {
  final int pizzaId;
  final VoidCallback? onChanged;

  const FavoriteButton({super.key, required this.pizzaId, this.onChanged});

  @override
  State<FavoriteButton> createState() => _FavoriteButtonState();
}

class _FavoriteButtonState extends State<FavoriteButton> {
  final FavoriteService _service = FavoriteService();
  bool _isFavorite = false;

  @override
  void initState() {
    super.initState();
    _loadState();
  }

  Future<void> _loadState() async {
    final ids = await _service.getFavoriteIds();
    if (mounted) setState(() => _isFavorite = ids.contains(widget.pizzaId));
  }

  Future<void> _toggle() async {
    final next = await _service.toggleFavorite(widget.pizzaId);
    if (mounted) setState(() => _isFavorite = next);
    widget.onChanged?.call();
  }

  @override
  Widget build(BuildContext context) {
    return IconButton(
      icon: Icon(
        _isFavorite ? Icons.favorite : Icons.favorite_border,
        color: _isFavorite ? Colors.red : null,
      ),
      onPressed: _toggle,
    );
  }
}
