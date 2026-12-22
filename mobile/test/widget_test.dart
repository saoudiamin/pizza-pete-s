import 'package:flutter_test/flutter_test.dart';
import 'package:pizza_petes_mobile/i18n/translations.dart';
import 'package:pizza_petes_mobile/widgets/images.dart';

void main() {
  test('FR, EN et AR ont les mêmes clés (hors catalogue)', () {
    Set<String> keys(String lang) =>
        translations[lang]!.keys.where((k) => !k.startsWith('cat.')).toSet();
    expect(keys('en'), keys('fr'));
    expect(keys('ar'), keys('fr'));
  });

  test('slugify construit le nom de fichier image', () {
    expect(slugify('Quatre Fromages'), 'quatre-fromages');
    expect(slugify('Orientale'), 'orientale');
    expect(slugify('Crème Brûlée'), 'creme-brulee');
  });
}
