// ios_sync_manager.dart
// Milestone 182 — Nexus iOS Companion: Background Sync, Handoff & Universal Links
// Coordinates BackgroundTasks, NSUserActivity (Handoff), and Universal Links.

import 'package:flutter/foundation.dart';
import '../workspace/workspace_manager.dart';

enum SyncTrigger { manual, backgroundTask, handoff, universalLink }

class SyncEvent {
  final String eventId;
  final SyncTrigger trigger;
  final String workspaceId;
  final bool succeeded;
  final DateTime triggeredAt;

  const SyncEvent({
    required this.eventId,
    required this.trigger,
    required this.workspaceId,
    required this.succeeded,
    required this.triggeredAt,
  });
}

class IOSSyncManager extends ChangeNotifier {
  static final IOSSyncManager _instance = IOSSyncManager._();
  static IOSSyncManager get instance => _instance;
  IOSSyncManager._();

  final List<SyncEvent> _syncHistory = [];
  List<SyncEvent> get syncHistory => List.unmodifiable(_syncHistory);

  String _backgroundSyncStatus = 'idle';
  String get backgroundSyncStatus => _backgroundSyncStatus;

  /// Trigger incremental workspace sync (manual or from BackgroundTasks).
  Future<SyncEvent> syncWorkspace(
    String workspaceId, {
    SyncTrigger trigger = SyncTrigger.manual,
  }) async {
    _backgroundSyncStatus = 'syncing';
    notifyListeners();

    // Delegate to shared WorkspaceManager
    await MobileWorkspaceManager.instance.syncWorkspace(workspaceId);

    final event = SyncEvent(
      eventId: 'sync-${workspaceId.hashCode.abs()}-${DateTime.now().millisecondsSinceEpoch}',
      trigger: trigger,
      workspaceId: workspaceId,
      succeeded: true,
      triggeredAt: DateTime.now(),
    );
    _syncHistory.insert(0, event);
    _backgroundSyncStatus = 'synced';
    notifyListeners();
    return event;
  }

  /// Handle Universal Link deep-link into a workspace.
  Future<bool> handleUniversalLink(String url) async {
    // Production: parse scheme nexus://workspace/{id} → open workspace
    if (url.contains('workspace')) {
      final wsId = url.split('/').last;
      await syncWorkspace(wsId, trigger: SyncTrigger.universalLink);
      return true;
    }
    return false;
  }

  /// Resume activity via Handoff (NSUserActivity).
  Future<bool> handleHandoff(String activityType, String workspaceId) async {
    // Production: continue NSUserActivity on new device
    if (activityType == 'io.nexus.ide.workspace') {
      await syncWorkspace(workspaceId, trigger: SyncTrigger.handoff);
      return true;
    }
    return false;
  }

  void clearHistory() {
    _syncHistory.clear();
    notifyListeners();
  }
}
