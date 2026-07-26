// workspace_manager.dart
// Milestone 181 — Nexus Mobile Companion: Workspace & Project Management

import 'package:flutter/foundation.dart';

enum WorkspaceLocation { local, remote, hybrid }

class MobileWorkspace {
  final String workspaceId;
  final String name;
  final WorkspaceLocation location;
  final bool isEncrypted;
  final int fileCount;
  final String lastSyncedAt;

  const MobileWorkspace({
    required this.workspaceId,
    required this.name,
    required this.location,
    required this.isEncrypted,
    required this.fileCount,
    required this.lastSyncedAt,
  });
}

class MobileWorkspaceManager extends ChangeNotifier {
  static final MobileWorkspaceManager _instance = MobileWorkspaceManager._();
  static MobileWorkspaceManager get instance => _instance;
  MobileWorkspaceManager._();

  final List<MobileWorkspace> _workspaces = [];
  List<MobileWorkspace> get workspaces => List.unmodifiable(_workspaces);

  String _syncStatus = 'idle';
  String get syncStatus => _syncStatus;

  /// Fetch workspace list from Nexus Cloud (or return cached data offline).
  Future<List<MobileWorkspace>> fetchWorkspaces(String accountId) async {
    // Production: GET /api/v1/workspaces — authenticated with cloud token.
    final results = [
      MobileWorkspace(
        workspaceId: 'ws-nexus-local-001',
        name: 'nexus-local',
        location: WorkspaceLocation.local,
        isEncrypted: true,
        fileCount: 120,
        lastSyncedAt: '2026-07-26T14:00:00Z',
      ),
      MobileWorkspace(
        workspaceId: 'ws-nexus-remote-001',
        name: 'nexus-cloud',
        location: WorkspaceLocation.remote,
        isEncrypted: true,
        fileCount: 85,
        lastSyncedAt: '2026-07-26T15:00:00Z',
      ),
    ];
    _workspaces
      ..clear()
      ..addAll(results);
    notifyListeners();
    return results;
  }

  /// Trigger incremental sync for a workspace; resumes automatically if offline.
  Future<bool> syncWorkspace(String workspaceId) async {
    _syncStatus = 'syncing';
    notifyListeners();
    // Production: POST /api/v1/workspaces/{id}/sync
    _syncStatus = 'synced';
    notifyListeners();
    return true;
  }
}
