import 'dart:convert';
import 'package:shared_preferences/shared_preferences.dart';

class FavoriteService {
  static const _storageKey = 'favorite_pizzas_ids';

  Future<Set<int>> getFavoriteIds() async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(_storageKey);
    if (raw == null) return {};
    final List<dynamic> decoded = jsonDecode(raw);
    return decoded.map((e) => (e as num).toInt()).toSet();
  }

  Future<bool> toggleFavorite(int pizzaId) async {
    final prefs = await SharedPreferences.getInstance();
    final current = await getFavoriteIds();
    final bool isNowFavorite;
    if (current.contains(pizzaId)) {
      current.remove(pizzaId);
      isNowFavorite = false;
    } else {
      current.add(pizzaId);
      isNowFavorite = true;
    }
    await prefs.setString(_storageKey, jsonEncode(current.toList()));
    return isNowFavorite;
  }
}
