// remote_approval_manager.dart
// Milestone 183 — Nexus Universal Mobile: Remote Approvals from any device
// Extends M181 RemoteControlManager with multi-device approval routing.
// An approval from ANY paired device (watch, tablet, phone) is authoritative.

import 'package:flutter/foundation.dart';

enum ApprovalChannel { phone, tablet, wearable }
enum ApprovalOutcome { approved, rejected, expired, pending }

class UniversalApprovalRequest {
  final String requestId;
  final String title;
  final String description;
  final String workspaceId;
  final ApprovalChannel initiatedFrom;
  ApprovalOutcome outcome;
  ApprovalChannel? resolvedFrom;
  final DateTime createdAt;
  final Duration expiresIn;

  UniversalApprovalRequest({
    required this.requestId,
    required this.title,
    required this.description,
    required this.workspaceId,
    required this.initiatedFrom,
    this.outcome = ApprovalOutcome.pending,
    this.resolvedFrom,
    required this.createdAt,
    this.expiresIn = const Duration(minutes: 5),
  });

  bool get isExpired =>
      DateTime.now().difference(createdAt) > expiresIn;
}

class RemoteApprovalManager extends ChangeNotifier {
  static final RemoteApprovalManager _instance = RemoteApprovalManager._();
  static RemoteApprovalManager get instance => _instance;
  RemoteApprovalManager._();

  final List<UniversalApprovalRequest> _requests = [];
  List<UniversalApprovalRequest> get pendingRequests =>
      List.unmodifiable(_requests.where((r) => r.outcome == ApprovalOutcome.pending).toList());

  UniversalApprovalRequest createRequest({
    required String title,
    required String description,
    required String workspaceId,
    ApprovalChannel initiatedFrom = ApprovalChannel.phone,
  }) {
    final request = UniversalApprovalRequest(
      requestId: 'approval-${title.hashCode.abs()}-${DateTime.now().millisecondsSinceEpoch}',
      title: title,
      description: description,
      workspaceId: workspaceId,
      initiatedFrom: initiatedFrom,
      createdAt: DateTime.now(),
    );
    _requests.add(request);
    notifyListeners();
    return request;
  }

  Future<bool> approve(String requestId,
      {ApprovalChannel from = ApprovalChannel.phone}) async {
    final req = _findRequest(requestId);
    if (req == null || req.isExpired) return false;
    req.outcome = ApprovalOutcome.approved;
    req.resolvedFrom = from;
    notifyListeners();
    // Production: POST /api/v1/approvals/{id}/approve
    return true;
  }

  bool reject(String requestId,
      {ApprovalChannel from = ApprovalChannel.phone}) {
    final req = _findRequest(requestId);
    if (req == null) return false;
    req.outcome = ApprovalOutcome.rejected;
    req.resolvedFrom = from;
    notifyListeners();
    return true;
  }

  UniversalApprovalRequest? _findRequest(String id) =>
      _requests.where((r) => r.requestId == id).firstOrNull;

  int get pendingCount => pendingRequests.length;
}
