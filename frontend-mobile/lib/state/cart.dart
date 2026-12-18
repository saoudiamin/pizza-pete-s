import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';

/// Panier local (le backend n'a pas encore d'API panier).
class Cart extends ChangeNotifier {
  static const _key = 'pizzapetes_compositions';
  List<dynamic> _items = [];

  int get count => _items.fold(0, (s, c) => s + (c['quantite'] as int));

  Future<void> load() async {
    final prefs = await SharedPreferences.getInstance();
    _items = jsonDecode(prefs.getString(_key) ?? '[]');
    notifyListeners();
  }

  Future<void> add(Map<String, dynamic> composition) async {
    _items.add(composition);
    notifyListeners();
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_key, jsonEncode(_items));
  }
}

final cart = Cart();
