import 'package:flutter/material.dart';

class TrackingScreen extends StatelessWidget {
  const TrackingScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final steps = [
      ('En attente', 'Commande bien reçue par Pizza Pete\'s', true),
      ('En préparation', 'Nos pizzaïolos étalent la pâte et préparent vos garnitures', false),
      ('Au four', 'Cuisson en cours', false),
      ('Prête / En livraison', 'Votre pizza arrive !', false),
    ];

    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: steps.length,
      itemBuilder: (context, index) {
        final (title, desc, active) = steps[index];
        return ListTile(
          leading: Icon(
            active ? Icons.check_circle : Icons.radio_button_unchecked,
            color: active ? Colors.green : Colors.grey,
          ),
          title: Text(title, style: const TextStyle(fontWeight: FontWeight.bold)),
          subtitle: Text(desc),
        );
      },
    );
  }
}