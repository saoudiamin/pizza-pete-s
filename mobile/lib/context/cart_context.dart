import 'package:flutter/foundation.dart';
import '../models/order.dart';
import '../services/cart_service.dart';
import 'auth_context.dart';

/// Panier du client connecté (équivalent de fetchCart / cart dans App.jsx).
class CartContext extends ChangeNotifier {
  Order cart = Order.empty;
  late final AuthContext _auth;
  int _lastUserId = 0;

  int get itemCount => cart.itemCount;

  /// À appeler une fois (main.dart) : suit la connexion / déconnexion.
  void attach(AuthContext auth) {
    _auth = auth;
    auth.addListener(_onAuthChanged);
    _onAuthChanged();
  }

  void _onAuthChanged() {
    final id = _auth.userId;
    if (id == _lastUserId) return;
    _lastUserId = id;
    if (id == 0) {
      cart = Order.empty;
      notifyListeners();
    } else {
      refresh();
    }
  }

  /// Recharge le panier ; en cas d'erreur réseau on garde l'état précédent.
  Future<void> refresh() async {
    if (!_auth.isLoggedIn) {
      cart = Order.empty;
      notifyListeners();
      return;
    }
    try {
      cart = await CartService.get(_auth.userId);
      notifyListeners();
    } catch (_) {
      // silencieux, comme le web
    }
  }

  /// Ajoute une pizza au panier du client connecté, puis recharge le panier.
  Future<void> add({
    required int pizzaId,
    required int sizeId,
    required int doughId,
    int quantity = 1,
    List<ToppingChoice> toppings = const [],
  }) async {
    await CartService.add(
      userId: _auth.userId,
      pizzaId: pizzaId,
      sizeId: sizeId,
      doughId: doughId,
      quantity: quantity,
      toppings: toppings,
    );
    await refresh();
  }

  Future<void> setQuantity(OrderItem item, int quantity) async {
    if (quantity <= 0) {
      await CartService.removeItem(_auth.userId, item.id);
    } else {
      await CartService.updateQuantity(_auth.userId, item.id, quantity);
    }
    await refresh();
  }

  Future<void> remove(OrderItem item) async {
    await CartService.removeItem(_auth.userId, item.id);
    await refresh();
  }

  /// Valide la commande (retrait sur place) et vide le panier.
  Future<Order> checkout({
    required String customerName,
    required String customerPhone,
    String notes = '',
  }) async {
    final order = await CartService.checkout(
      _auth.userId,
      customerName: customerName,
      customerPhone: customerPhone,
      notes: notes,
    );
    await refresh();
    return order;
  }
}
