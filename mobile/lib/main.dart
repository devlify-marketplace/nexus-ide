import 'package:flutter/material.dart';
import 'views/workspace_sync.dart';

void main() {
  runApp(const NexusMobileApp());
}

class NexusMobileApp extends StatelessWidget {
  const NexusMobileApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Nexus IDE Companion',
      theme: ThemeData.dark(),
      home: const WorkspaceSyncView(),
    );
  }
}
