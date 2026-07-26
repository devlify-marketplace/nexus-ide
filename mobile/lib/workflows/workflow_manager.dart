// workflow_manager.dart
// Milestone 184 — Nexus Mobile Productivity: Remote Workflow Management
// Run, approve, pause, resume, cancel, and monitor saved IDE workflows.

import 'package:flutter/foundation.dart';

enum WorkflowStatus {
  idle,
  running,
  awaitingApproval,
  paused,
  succeeded,
  failed,
  cancelled,
}

class WorkflowStep {
  final String stepId;
  final String name;
  final bool requiresApproval;
  WorkflowStatus status;

  WorkflowStep({
    required this.stepId,
    required this.name,
    required this.requiresApproval,
    this.status = WorkflowStatus.idle,
  });
}

class MobileWorkflow {
  final String workflowId;
  final String name;
  final String workspaceId;
  final List<WorkflowStep> steps;
  WorkflowStatus status;
  int currentStepIndex;
  final DateTime createdAt;

  MobileWorkflow({
    required this.workflowId,
    required this.name,
    required this.workspaceId,
    required this.steps,
    this.status = WorkflowStatus.idle,
    this.currentStepIndex = 0,
    required this.createdAt,
  });

  WorkflowStep? get currentStep =>
      (currentStepIndex < steps.length) ? steps[currentStepIndex] : null;
}

class WorkflowManager extends ChangeNotifier {
  static final WorkflowManager _instance = WorkflowManager._();
  static WorkflowManager get instance => _instance;
  WorkflowManager._();

  final List<MobileWorkflow> _workflows = [];
  List<MobileWorkflow> get workflows => List.unmodifiable(_workflows);

  MobileWorkflow createWorkflow({
    required String name,
    required String workspaceId,
    required List<WorkflowStep> steps,
  }) {
    final workflow = MobileWorkflow(
      workflowId: 'wf-${name.hashCode.abs()}-${DateTime.now().millisecondsSinceEpoch}',
      name: name,
      workspaceId: workspaceId,
      steps: steps,
      createdAt: DateTime.now(),
    );
    _workflows.add(workflow);
    notifyListeners();
    return workflow;
  }

  Future<bool> startWorkflow(String workflowId) async {
    final wf = _find(workflowId);
    if (wf == null) return false;
    wf.status = WorkflowStatus.running;
    if (wf.currentStep?.requiresApproval == true) {
      wf.status = WorkflowStatus.awaitingApproval;
    }
    notifyListeners();
    return true;
  }

  bool pauseWorkflow(String workflowId) {
    final wf = _find(workflowId);
    if (wf == null || wf.status != WorkflowStatus.running) return false;
    wf.status = WorkflowStatus.paused;
    notifyListeners();
    return true;
  }

  bool resumeWorkflow(String workflowId) {
    final wf = _find(workflowId);
    if (wf == null || wf.status != WorkflowStatus.paused) return false;
    wf.status = WorkflowStatus.running;
    notifyListeners();
    return true;
  }

  bool cancelWorkflow(String workflowId) {
    final wf = _find(workflowId);
    if (wf == null) return false;
    wf.status = WorkflowStatus.cancelled;
    notifyListeners();
    return true;
  }

  /// Approve the current approval-gated step and advance the workflow.
  bool approveCurrentStep(String workflowId) {
    final wf = _find(workflowId);
    if (wf == null || wf.status != WorkflowStatus.awaitingApproval) return false;
    wf.currentStep?.status = WorkflowStatus.succeeded;
    wf.currentStepIndex++;
    wf.status = wf.currentStepIndex >= wf.steps.length
        ? WorkflowStatus.succeeded
        : WorkflowStatus.running;
    notifyListeners();
    return true;
  }

  MobileWorkflow? _find(String id) =>
      _workflows.where((w) => w.workflowId == id).firstOrNull;

  int get activeCount =>
      _workflows.where((w) => w.status == WorkflowStatus.running ||
          w.status == WorkflowStatus.awaitingApproval).length;
}
