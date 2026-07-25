import 'package:flutter/material.dart';

void main() {
  runApp(const NexusMobileApp());
}

class NexusMobileApp extends StatelessWidget {
  const NexusMobileApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Nexus Mobile Companion',
      theme: ThemeData.dark().copyWith(
        primaryColor: const Color(0xFF00D2FF),
        scaffoldBackgroundColor: const Color(0xFF1E1E2E),
      ),
      home: Scaffold(
        appBar: AppBar(
          title: const Text('Nexus Mobile App'),
          backgroundColor: const Color(0xFF181825),
        ),
        body: Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              const Icon(Icons.phone_android, size: 80, color: Color(0xFF00D2FF)),
              const SizedBox(height: 20),
              const Text(
                '📱 Built with Nexus Mobile Companion SDK',
                style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold),
              ),
              const SizedBox(height: 10),
              const Text(
                'Supports Android & iOS Cross-Platform Builds',
                style: TextStyle(color: Colors.grey),
              ),
              const SizedBox(height: 30),
              ElevatedButton(
                onPressed: () {},
                child: const Text('Connect to Nexus Cloud'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
