import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

/// Champ de formulaire avec message d'erreur sous le champ.
class PpField extends StatelessWidget {
  final TextEditingController controller;
  final String label;
  final String? errorText;
  final bool obscure;
  final TextInputType? keyboard;
  final TextInputAction? action;
  final List<TextInputFormatter>? formatters;
  final int maxLines;
  final ValueChanged<String>? onChanged;
  final ValueChanged<String>? onSubmitted;
  final String? hint;

  const PpField({
    super.key,
    required this.controller,
    required this.label,
    this.errorText,
    this.obscure = false,
    this.keyboard,
    this.action,
    this.formatters,
    this.maxLines = 1,
    this.onChanged,
    this.onSubmitted,
    this.hint,
  });

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 14),
      child: TextField(
        controller: controller,
        obscureText: obscure,
        keyboardType: keyboard,
        textInputAction: action,
        inputFormatters: formatters,
        maxLines: obscure ? 1 : maxLines,
        onChanged: onChanged,
        onSubmitted: onSubmitted,
        decoration: InputDecoration(
          labelText: label,
          hintText: hint,
          errorText: errorText,
          errorMaxLines: 3,
        ),
      ),
    );
  }
}

/// Valide un email simplement (même contrôle que le web).
bool isValidEmail(String s) =>
    RegExp(r'^[^@\s]+@[^@\s]+\.[^@\s]+$').hasMatch(s.trim());
