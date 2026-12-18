import 'package:flutter/material.dart';
import '../services/api_service.dart';

class ComposerScreen extends StatefulWidget {
  const ComposerScreen({super.key});

  @override
  State<ComposerScreen> createState() => _ComposerScreenState();
}

class _ComposerScreenState extends State<ComposerScreen> {
  static const Color bordeaux = Color(0xFF6B1D2F);
  static const Color cream = Color(0xFFFAF7F2);

  late Future<List<dynamic>> _pizzasFuture;

  static const _tailles = [
    {'id': 1, 'nom': 'Moyenne', 'supplement': 0.0},
    {'id': 2, 'nom': 'Grande', 'supplement': 4.0},
  ];

  static const _pates = [
    {'id': 1, 'nom': 'Classique', 'supplement': 0.0},
    {'id': 2, 'nom': 'Fine', 'supplement': 0.0},
    {'id': 3, 'nom': 'Épaisse', 'supplement': 2.0},
  ];

  static const _garnitures = [
    {'id': 1, 'nom': 'Mozzarella extra', 'prix': 2.0},
    {'id': 2, 'nom': 'Olives noires', 'prix': 1.5},
    {'id': 3, 'nom': 'Champignons', 'prix': 2.0},
    {'id': 4, 'nom': 'Poivrons', 'prix': 1.5},
    {'id': 5, 'nom': 'Thon', 'prix': 3.0},
    {'id': 6, 'nom': 'Pepperoni', 'prix': 3.0},
  ];

  @override
  void initState() {
    super.initState();
    _pizzasFuture = ApiService.getPizzas();
  }

  void _openCustomizeSheet(Map<String, dynamic> pizza) {
    int selectedTailleId = _tailles.first['id'] as int;
    int selectedPateId = _pates.first['id'] as int;
    int quantity = 1;
    final Set<int> selectedGarnitures = {};
    bool adding = false;

    final double basePrice = (pizza['prixBase'] as num?)?.toDouble() ?? 0.0;

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: cream,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      builder: (ctx) {
        return StatefulBuilder(
          builder: (ctx, setModalState) {
            final tailleSupp = (_tailles.firstWhere(
              (t) => t['id'] == selectedTailleId,
            )['supplement'] as num)
                .toDouble();
            final pateSupp = (_pates.firstWhere(
              (p) => p['id'] == selectedPateId,
            )['supplement'] as num)
                .toDouble();
            final garnituresSupp = _garnitures
                .where((g) => selectedGarnitures.contains(g['id']))
                .fold<double>(
                  0.0,
                  (sum, g) => sum + (g['prix'] as num).toDouble(),
                );
            final total =
                (basePrice + tailleSupp + pateSupp + garnituresSupp) * quantity;

            return Padding(
              padding: EdgeInsets.only(
                left: 20,
                right: 20,
                top: 20,
                bottom: MediaQuery.of(ctx).viewInsets.bottom + 24,
              ),
              child: SingleChildScrollView(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Expanded(
                          child: Text(
                            pizza['nom'] ?? 'Pizza',
                            style: const TextStyle(
                              fontSize: 22,
                              fontWeight: FontWeight.bold,
                              color: bordeaux,
                            ),
                          ),
                        ),
                        IconButton(
                          icon: const Icon(Icons.close),
                          onPressed: () => Navigator.pop(ctx),
                        ),
                      ],
                    ),
                    if ((pizza['description'] ?? '').toString().isNotEmpty)
                      Padding(
                        padding: const EdgeInsets.only(bottom: 16),
                        child: Text(
                          pizza['description'].toString(),
                          style: TextStyle(color: Colors.grey.shade700),
                        ),
                      ),
                    const Text(
                      'Taille',
                      style:
                          TextStyle(fontWeight: FontWeight.bold, fontSize: 16),
                    ),
                    const SizedBox(height: 8),
                    Wrap(
                      spacing: 8,
                      children: _tailles.map((t) {
                        final id = t['id'] as int;
                        final supp = (t['supplement'] as num).toDouble();
                        return ChoiceChip(
                          label: Text(
                            supp > 0
                                ? '${t['nom']} (+${supp.toStringAsFixed(0)} DT)'
                                : t['nom'].toString(),
                          ),
                          selected: selectedTailleId == id,
                          selectedColor: bordeaux.withOpacity(0.18),
                          onSelected: (_) =>
                              setModalState(() => selectedTailleId = id),
                        );
                      }).toList(),
                    ),
                    const SizedBox(height: 16),
                    const Text(
                      'Pâte',
                      style:
                          TextStyle(fontWeight: FontWeight.bold, fontSize: 16),
                    ),
                    const SizedBox(height: 8),
                    Wrap(
                      spacing: 8,
                      children: _pates.map((p) {
                        final id = p['id'] as int;
                        final supp = (p['supplement'] as num).toDouble();
                        return ChoiceChip(
                          label: Text(
                            supp > 0
                                ? '${p['nom']} (+${supp.toStringAsFixed(0)} DT)'
                                : p['nom'].toString(),
                          ),
                          selected: selectedPateId == id,
                          selectedColor: bordeaux.withOpacity(0.18),
                          onSelected: (_) =>
                              setModalState(() => selectedPateId = id),
                        );
                      }).toList(),
                    ),
                    const SizedBox(height: 16),
                    const Text(
                      'Garnitures supplémentaires',
                      style:
                          TextStyle(fontWeight: FontWeight.bold, fontSize: 16),
                    ),
                    const SizedBox(height: 8),
                    Wrap(
                      spacing: 8,
                      runSpacing: 8,
                      children: _garnitures.map((g) {
                        final id = g['id'] as int;
                        final isSelected = selectedGarnitures.contains(id);
                        return FilterChip(
                          label: Text('${g['nom']} (+${g['prix']} DT)'),
                          selected: isSelected,
                          selectedColor: bordeaux.withOpacity(0.18),
                          onSelected: (val) {
                            setModalState(() {
                              if (val) {
                                selectedGarnitures.add(id);
                              } else {
                                selectedGarnitures.remove(id);
                              }
                            });
                          },
                        );
                      }).toList(),
                    ),
                    const SizedBox(height: 16),
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        const Text(
                          'Quantité',
                          style: TextStyle(
                              fontWeight: FontWeight.bold, fontSize: 16),
                        ),
                        Row(
                          children: [
                            IconButton(
                              onPressed: quantity > 1
                                  ? () => setModalState(() => quantity--)
                                  : null,
                              icon: const Icon(Icons.remove_circle_outline),
                            ),
                            Text(
                              '$quantity',
                              style: const TextStyle(
                                fontSize: 16,
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                            IconButton(
                              onPressed: () => setModalState(() => quantity++),
                              icon: const Icon(Icons.add_circle_outline),
                            ),
                          ],
                        ),
                      ],
                    ),
                    const SizedBox(height: 16),
                    ElevatedButton(
                      style: ElevatedButton.styleFrom(
                        backgroundColor: bordeaux,
                        foregroundColor: Colors.white,
                        padding: const EdgeInsets.symmetric(vertical: 14),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(12),
                        ),
                      ),
                      onPressed: adding
                          ? null
                          : () async {
                              setModalState(() => adding = true);
                              try {
                                await ApiService.addToCart({
                                  'userId': ApiService.demoUserId,
                                  'pizzaId': pizza['idPizza'],
                                  'tailleId': selectedTailleId,
                                  'pateId': selectedPateId,
                                  'quantity': quantity,
                                  'garnitures': selectedGarnitures
                                      .map((id) => {
                                            'garnitureId': id,
                                            'action': 'AJOUT',
                                          })
                                      .toList(),
                                });
                                if (!ctx.mounted) return;
                                Navigator.pop(ctx);
                                if (!mounted) return;
                                ScaffoldMessenger.of(context).showSnackBar(
                                  SnackBar(
                                    content: Text(
                                      '${pizza['nom']} ajoutée au panier !',
                                    ),
                                  ),
                                );
                              } catch (e) {
                                if (!mounted) return;
                                ScaffoldMessenger.of(context).showSnackBar(
                                  SnackBar(content: Text('Erreur : $e')),
                                );
                              } finally {
                                if (ctx.mounted) {
                                  setModalState(() => adding = false);
                                }
                              }
                            },
                      child: adding
                          ? const SizedBox(
                              height: 20,
                              width: 20,
                              child: CircularProgressIndicator(
                                strokeWidth: 2,
                                color: Colors.white,
                              ),
                            )
                          : Text(
                              'Ajouter au panier • ${total.toStringAsFixed(2)} DT',
                            ),
                    ),
                  ],
                ),
              ),
            );
          },
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    return FutureBuilder<List<dynamic>>(
      future: _pizzasFuture,
      builder: (context, snapshot) {
        if (snapshot.connectionState == ConnectionState.waiting) {
          return const Center(child: CircularProgressIndicator());
        }
        if (snapshot.hasError) {
          return Center(
            child: Text(
              'Erreur chargement pizzas : ${snapshot.error}',
              style: const TextStyle(color: Colors.red),
            ),
          );
        }
        final pizzas = snapshot.data ?? [];
        return ListView.builder(
          padding: const EdgeInsets.all(16),
          itemCount: pizzas.length,
          itemBuilder: (context, index) {
            final pizza = pizzas[index] as Map<String, dynamic>;
            return Card(
              margin: const EdgeInsets.only(bottom: 12),
              child: ListTile(
                title: Text(
                  pizza['nom'] ?? 'Pizza',
                  style: const TextStyle(fontWeight: FontWeight.bold),
                ),
                subtitle: Text('${pizza['prixBase'] ?? '--'} DT'),
                trailing: ElevatedButton(
                  style: ElevatedButton.styleFrom(
                    backgroundColor: bordeaux,
                    foregroundColor: Colors.white,
                  ),
                  onPressed: () => _openCustomizeSheet(pizza),
                  child: const Text('Personnaliser'),
                ),
                onTap: () => _openCustomizeSheet(pizza),
              ),
            );
          },
        );
      },
    );
  }
}