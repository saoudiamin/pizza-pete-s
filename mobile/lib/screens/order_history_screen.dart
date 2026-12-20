import 'package:flutter/material.dart';
import '../services/order_service.dart';
import 'order_status_screen.dart';

class OrderHistoryScreen extends StatefulWidget {
  const OrderHistoryScreen({super.key});

  @override
  State<OrderHistoryScreen> createState() => _OrderHistoryScreenState();
}

class _OrderHistoryScreenState extends State<OrderHistoryScreen> {
  final OrderService _service = OrderService();
  late Future<dynamic> _futureOrders;

  @override
  void initState() {
    super.initState();
    _futureOrders = _service.getOrderHistory();
  }

  Future<void> _handleReorder(int orderId) async {
    try {
      await _service.reorder(orderId);
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Articles ajoutes au panier.')),
      );
    } on AuthExpiredException {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Session expiree, reconnecte-toi.')),
      );
    } catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Erreur : $e')),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Historique des commandes')),
      body: FutureBuilder<dynamic>(
        future: _futureOrders,
        builder: (context, snapshot) {
          if (snapshot.connectionState == ConnectionState.waiting) {
            return const Center(child: CircularProgressIndicator());
          }
          if (snapshot.hasError) {
            return Center(child: Text('Erreur : ${snapshot.error}'));
          }
          final orders = snapshot.data ?? [];
          if (orders.isEmpty) {
            return const Center(child: Text('Aucune commande trouvee.'));
          }

          return ListView.builder(
            itemCount: orders.length,
            itemBuilder: (context, i) {
              final order = orders[i];
              final id = (order['id'] as num?)?.toInt() ?? 0;
              final code = (order['orderCode'] ?? '').toString();
              final total = order['montantTotal'] ?? order['total'] ?? '';
              final statut = (order['statut'] ?? '').toString();

              return Card(
                margin: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
                child: ListTile(
                  title: Text('Commande $code'),
                  subtitle: Text('Statut: $statut  •  Total: $total'),
                  trailing: Wrap(
                    spacing: 6,
                    children: [
                      IconButton(
                        tooltip: 'Suivre',
                        icon: const Icon(Icons.track_changes),
                        onPressed: () => Navigator.push(
                          context,
                          MaterialPageRoute(
                            builder: (_) => OrderStatusScreen(initialCode: code),
                          ),
                        ),
                      ),
                      FilledButton.tonal(
                        onPressed: () => _handleReorder(id),
                        child: const Text('Recommander'),
                      ),
                    ],
                  ),
                ),
              );
            },
          );
        },
      ),
    );
  }
}

