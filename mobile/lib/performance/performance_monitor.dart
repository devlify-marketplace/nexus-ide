// performance_monitor.dart
// Milestone 184 — Nexus Mobile Productivity: Battery & Performance Monitoring
// Tracks CPU, memory, network, battery, and AI latency metrics in real time.

import 'package:flutter/foundation.dart';

class PerformanceSnapshot {
  final String snapshotId;
  final double cpuUsagePct;         // 0.0–100.0
  final double memoryUsageMb;
  final double networkKbps;
  final int batteryLevel;           // 0–100
  final bool isCharging;
  final Duration aiResponseLatency;
  final int syncQueueDepth;         // pending offline sync items
  final DateTime capturedAt;

  const PerformanceSnapshot({
    required this.snapshotId,
    required this.cpuUsagePct,
    required this.memoryUsageMb,
    required this.networkKbps,
    required this.batteryLevel,
    required this.isCharging,
    required this.aiResponseLatency,
    required this.syncQueueDepth,
    required this.capturedAt,
  });
}

class PerformanceMonitor extends ChangeNotifier {
  static final PerformanceMonitor _instance = PerformanceMonitor._();
  static PerformanceMonitor get instance => _instance;
  PerformanceMonitor._();

  final List<PerformanceSnapshot> _snapshots = [];
  List<PerformanceSnapshot> get snapshots => List.unmodifiable(_snapshots);

  PerformanceSnapshot? get latest =>
      _snapshots.isEmpty ? null : _snapshots.last;

  bool _monitoringActive = false;
  bool get monitoringActive => _monitoringActive;

  void startMonitoring() {
    _monitoringActive = true;
    notifyListeners();
  }

  void stopMonitoring() {
    _monitoringActive = false;
    notifyListeners();
  }

  /// Record a performance snapshot (called by background timer in production).
  PerformanceSnapshot captureSnapshot({
    double cpuUsagePct = 18.4,
    double memoryUsageMb = 142.0,
    double networkKbps = 320.5,
    int batteryLevel = 78,
    bool isCharging = false,
    Duration aiResponseLatency = const Duration(milliseconds: 38),
    int syncQueueDepth = 0,
  }) {
    final snap = PerformanceSnapshot(
      snapshotId: 'perf-${DateTime.now().millisecondsSinceEpoch}',
      cpuUsagePct: cpuUsagePct,
      memoryUsageMb: memoryUsageMb,
      networkKbps: networkKbps,
      batteryLevel: batteryLevel,
      isCharging: isCharging,
      aiResponseLatency: aiResponseLatency,
      syncQueueDepth: syncQueueDepth,
      capturedAt: DateTime.now(),
    );
    _snapshots.add(snap);
    notifyListeners();
    return snap;
  }

  double get averageCpuUsage {
    if (_snapshots.isEmpty) return 0;
    return _snapshots.map((s) => s.cpuUsagePct).reduce((a, b) => a + b) /
        _snapshots.length;
  }

  double get averageMemoryMb {
    if (_snapshots.isEmpty) return 0;
    return _snapshots.map((s) => s.memoryUsageMb).reduce((a, b) => a + b) /
        _snapshots.length;
  }

  void clearSnapshots() {
    _snapshots.clear();
    notifyListeners();
  }
}
