import 'package:flutter/material.dart';

void main() {
  runApp(const NexusMobileApp());
}

class NexusMobileApp extends StatelessWidget {
  const NexusMobileApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Nexus IDE Mobile Companion',
      theme: ThemeData.dark(),
      home: const DashboardScreen(),
    );
  }
}

class DashboardScreen extends StatelessWidget {
  const DashboardScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Nexus Workspace Dashboard'),
      ),
      body: const Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(Icons.developer_board, size: 64, color: Colors.blueAccent),
            SizedBox(height: 16),
            Text('Nexus IDE Mobile Companion Engine Active', style: TextStyle(fontSize: 18)),
          ],
        ),
      ),
    );
  }
}
