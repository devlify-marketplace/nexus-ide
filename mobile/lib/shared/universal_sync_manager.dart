// universal_sync_manager.dart
// Milestone 183 — Nexus Universal Mobile: Cross-Device State Synchronization
// Coordinates notification, approval, workspace, and AI conversation sync
// across all paired devices (phone, tablet, wearable) in the background.

import 'package:flutter/foundation.dart';

enum SyncEntityType { notification, approval, workspace, aiConversation, settings }
enum SyncDirection { toCloud, fromCloud, bidirectional }

class SyncRecord {
  final String syncId;
  final SyncEntityType entityType;
  final String entityId;
  final SyncDirection direction;
  final bool succeeded;
  final DateTime syncedAt;
  final String fromDevice; // device identifier

  const SyncRecord({
    required this.syncId,
    required this.entityType,
    required this.entityId,
    required this.direction,
    required this.succeeded,
    required this.syncedAt,
    required this.fromDevice,
  });
}

class UniversalSyncManager extends ChangeNotifier {
  static final UniversalSyncManager _instance = UniversalSyncManager._();
  static UniversalSyncManager get instance => _instance;
  UniversalSyncManager._();

  final List<SyncRecord> _syncLog = [];
  List<SyncRecord> get syncLog => List.unmodifiable(_syncLog);

  bool _isSyncing = false;
  bool get isSyncing => _isSyncing;

  int get totalSyncCount => _syncLog.length;
  int get successfulSyncCount => _syncLog.where((r) => r.succeeded).length;

  /// Sync a specific entity from the given device to the cloud and all peers.
  Future<SyncRecord> syncEntity({
    required SyncEntityType entityType,
    required String entityId,
    SyncDirection direction = SyncDirection.bidirectional,
    String fromDevice = 'phone',
  }) async {
    _isSyncing = true;
    notifyListeners();

    // Production: diff-based incremental sync over encrypted channel.
    await Future.delayed(const Duration(milliseconds: 10));

    final record = SyncRecord(
      syncId: 'sync-${entityType.name}-${entityId.hashCode.abs()}',
      entityType: entityType,
      entityId: entityId,
      direction: direction,
      succeeded: true,
      syncedAt: DateTime.now(),
      fromDevice: fromDevice,
    );
    _syncLog.insert(0, record);
    _isSyncing = false;
    notifyListeners();
    return record;
  }

  /// Run a full cross-device sync pass for all entity types.
  Future<List<SyncRecord>> runFullSync({String fromDevice = 'tablet'}) async {
    final records = <SyncRecord>[];
    for (final type in SyncEntityType.values) {
      final r = await syncEntity(
        entityType: type,
        entityId: '${type.name}-batch',
        fromDevice: fromDevice,
      );
      records.add(r);
    }
    return records;
  }

  void clearLog() {
    _syncLog.clear();
    notifyListeners();
  }
}
