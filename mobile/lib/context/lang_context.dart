import 'package:flutter/material.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../i18n/translations.dart';
import '../services/api.dart';

class LangContext extends ChangeNotifier {
  String lang = 'fr';

  bool get isRtl => lang == 'ar';
  TextDirection get direction => isRtl ? TextDirection.rtl : TextDirection.ltr;

  Future<void> init() async {
    final p = await SharedPreferences.getInstance();
    final saved = p.getString('pp_lang');
    if (saved != null && translations.containsKey(saved)) {
      lang = saved;
    }
    notifyListeners();
  }

  Future<void> setLang(String code) async {
    if (!translations.containsKey(code)) return;
    lang = code;
    notifyListeners();
    final p = await SharedPreferences.getInstance();
    await p.setString('pp_lang', code);
  }

  /// tr('lgTitle')  ou  tr('mnAdded', {'name': 'Reine'})
  String tr(String key, [Map<String, Object?>? params]) {
    var s = translations[lang]?[key] ?? translations['fr']?[key] ?? key;
    if (params != null) {
      params.forEach((k, v) {
        s = s.replaceAll('{$k}', '${v ?? ''}');
      });
    }
    return s;
  }

  /// Nom de catalogue (pizza, taille, pâte, garniture) : traduit si connu, sinon tel quel.
  String nm(String name) => translations[lang]?['cat.$name'] ?? name;

  /// Statut de commande traduit.
  String status(String code) => translations[lang]?['status.$code'] ?? code;

  /// Message d'erreur lisible : clé de traduction, « mnServer:500 » ou texte du back.
  String err(Object e) {
    final m = e is ApiException ? e.message : e.toString();
    if (m.startsWith('mnServer:')) {
      return tr('mnServer', {'n': m.substring('mnServer:'.length)});
    }
    if (translations['fr']!.containsKey(m)) return tr(m);
    return m;
  }
}
