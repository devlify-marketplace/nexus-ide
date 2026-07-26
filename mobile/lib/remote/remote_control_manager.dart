// remote_control_manager.dart
// Milestone 181 — Nexus Mobile Companion: Approved Remote Task Execution
// The companion NEVER executes destructive operations without explicit approval.

import 'package:flutter/foundation.dart';

enum RemoteAction {
  startBuild,
  cancelBuild,
  runTests,
  restartAiServices,
  approveAiAction,
  approveGitAction,
  approveDeployment,
}

enum ApprovalStatus { pending, approved, rejected }

class RemoteActionRequest {
  final String requestId;
  final RemoteAction action;
  final String workspaceId;
  final String description;
  ApprovalStatus approvalStatus;

  RemoteActionRequest({
    required this.requestId,
    required this.action,
    required this.workspaceId,
    required this.description,
    this.approvalStatus = ApprovalStatus.pending,
  });
}

class RemoteControlManager extends ChangeNotifier {
  static final RemoteControlManager _instance = RemoteControlManager._();
  static RemoteControlManager get instance => _instance;
  RemoteControlManager._();

  final List<RemoteActionRequest> _pendingRequests = [];
  List<RemoteActionRequest> get pendingRequests =>
      List.unmodifiable(_pendingRequests);

  /// Submit a remote action for approval. Approval is ALWAYS required.
  RemoteActionRequest submitAction({
    required RemoteAction action,
    required String workspaceId,
    required String description,
  }) {
    final request = RemoteActionRequest(
      requestId: 'req-${action.name}-${DateTime.now().millisecondsSinceEpoch}',
      action: action,
      workspaceId: workspaceId,
      description: description,
    );
    _pendingRequests.add(request);
    notifyListeners();
    return request;
  }

  /// Developer explicitly approves the action.
  Future<bool> approveAction(String requestId) async {
    final req = _findRequest(requestId);
    if (req == null) return false;
    req.approvalStatus = ApprovalStatus.approved;
    _pendingRequests.remove(req);
    notifyListeners();
    // Production: POST /api/v1/actions/{requestId}/approve with auth token.
    return true;
  }

  bool rejectAction(String requestId) {
    final req = _findRequest(requestId);
    if (req == null) return false;
    req.approvalStatus = ApprovalStatus.rejected;
    _pendingRequests.remove(req);
    notifyListeners();
    return true;
  }

  RemoteActionRequest? _findRequest(String id) =>
      _pendingRequests.where((r) => r.requestId == id).firstOrNull;
}
