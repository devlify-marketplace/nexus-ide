import 'package:flutter/material.dart';

class WorkspaceSyncView extends StatelessWidget {
  const WorkspaceSyncView({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Nexus IDE Mobile Workspace Sync'),
      ),
      body: const Center(
        child: Text('Connected to Nexus Desktop Engine (Native C++20)'),
      ),
    );
  }
}
