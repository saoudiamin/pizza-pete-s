import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import 'app.dart';
export 'app.dart';
import 'context/auth_context.dart';
import 'context/lang_context.dart';
import 'context/theme_context.dart';

void main() => runApp(
  MultiProvider(
    providers: [
      ChangeNotifierProvider(create: (_) => AuthContext()),
      ChangeNotifierProvider(create: (_) => LangContext()),
      ChangeNotifierProvider(create: (_) => ThemeContext()),
    ],
    child: const PizzaApp(),
  ),
);
