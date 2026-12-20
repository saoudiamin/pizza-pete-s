import 'package:flutter/material.dart';
import '../services/order_service.dart';

class OrderStatusScreen extends StatefulWidget {
  final String? initialCode;
  const OrderStatusScreen({super.key, this.initialCode});

  @override
  State<OrderStatusScreen> createState() => _OrderStatusScreenState();
}

class _OrderStatusScreenState extends State<OrderStatusScreen> {
  final OrderService _service = OrderService();
  late final TextEditingController _codeController;

  bool _loading = false;
  String? _error;
  Map<String, dynamic>? _orderData;

  static const List<String> _steps = [
    'EN_ATTENTE',
    'EN_PREPARATION',
    'PRETE',
    'LIVREE',
  ];

  @override
  void initState() {
    super.initState();
    _codeController = TextEditingController(text: widget.initialCode ?? '');
    if (widget.initialCode != null && widget.initialCode!.isNotEmpty) {
      _fetchStatus();
    }
  }

  Future<void> _fetchStatus() async {
    final code = _codeController.text.trim();
    if (code.isEmpty) {
      setState(() => _error = 'Entre un code de commande.');
      return;
    }

    setState(() {
      _loading = true;
      _error = null;
      _orderData = null;
    });

    try {
      final data = await _service.getOrderStatus(code);
      setState(() => _orderData = data);
    } on AuthExpiredException {
      setState(() => _error = 'Session expirée (401). Reconnecte-toi.');
    } on OrderNotFoundException {
      setState(() => _error = 'Commande introuvable (404).');
    } catch (e) {
      setState(() => _error = e.toString());
    } finally {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final statut = (_orderData?['statut'] ?? _orderData?['status'] ?? '').toString();
    final currentIndex = _steps.indexOf(statut);

    return Scaffold(
      appBar: AppBar(title: const Text('Suivi de commande')),
      body: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          children: [
            Row(
              children: [
                Expanded(
                  child: TextField(
                    controller: _codeController,
                    decoration: const InputDecoration(
                      labelText: 'Code commande (ex: CMD-102)',
                      border: OutlineInputBorder(),
                    ),
                  ),
                ),
                const SizedBox(width: 10),
                FilledButton(
                  onPressed: _loading ? null : _fetchStatus,
                  child: const Text('Suivre'),
                ),
              ],
            ),
            const SizedBox(height: 20),
            if (_loading) const CircularProgressIndicator(),
            if (_error != null)
              Text(_error!, style: const TextStyle(color: Colors.red)),
            if (_orderData != null) ...[
              Card(
                child: ListTile(
                  title: Text('Commande : ${_orderData!['orderCode'] ?? _codeController.text}'),
                  subtitle: Text('Statut actuel : $statut'),
                ),
              ),
              const SizedBox(height: 12),
              ...List.generate(_steps.length, (index) {
                final done = currentIndex >= index;
                return ListTile(
                  leading: Icon(
                    done ? Icons.check_circle : Icons.radio_button_unchecked,
                    color: done ? Colors.green : Colors.grey,
                  ),
                  title: Text(_steps[index].replaceAll('_', ' ')),
                );
              }),
            ],
          ],
        ),
      ),
    );
  }
}
