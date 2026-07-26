// test_milestone184_productivity.dart
// Milestone 184 — Nexus Mobile Productivity Platform Test Suite

import 'package:flutter_test/flutter_test.dart';
import 'package:nexus_mobile_companion/ai/mobile_ai_manager.dart';
import 'package:nexus_mobile_companion/workflows/workflow_manager.dart';
import 'package:nexus_mobile_companion/tasks/task_manager.dart';
import 'package:nexus_mobile_companion/performance/performance_monitor.dart';

void main() {
  group('Milestone 184: Nexus Mobile Productivity Platform', () {

    // ─── 1. Mobile AI Manager ────────────────────────────────────────────
    group('MobileAIManager', () {
      setUp(() => MobileAIManager.instance.clearHistory());

      test('chat request returns correct type and workspace context', () async {
        MobileAIManager.instance.setWorkspaceContext('ws-nexus-remote-001');
        final response = await MobileAIManager.instance.sendRequest(
          type: AIRequestType.chat,
          prompt: 'How do I optimize this loop?',
        );
        expect(response.type, AIRequestType.chat);
        expect(response.content, contains('ws-nexus-remote-001'));
        expect(response.tokensUsed, greaterThan(0));
        expect(response.cached, isFalse);
        expect(MobileAIManager.instance.history.length, 1);
      });

      test('bugAnalysis request records correct type', () async {
        final r = await MobileAIManager.instance.sendRequest(
          type: AIRequestType.bugAnalysis,
          prompt: 'Null pointer at engine.cpp:42',
          workspaceId: 'ws-nexus-001',
        );
        expect(r.type, AIRequestType.bugAnalysis);
        expect(r.content, contains('BUGANALYSIS'));
      });

      test('commitSummary request uses override workspaceId', () async {
        MobileAIManager.instance.setWorkspaceContext('ws-default');
        final r = await MobileAIManager.instance.sendRequest(
          type: AIRequestType.commitSummary,
          prompt: 'Summarise the last 5 commits',
          workspaceId: 'ws-override-001',
        );
        expect(r.content, contains('ws-override-001'));
      });

      test('isProcessing is false after request completes', () async {
        await MobileAIManager.instance.sendRequest(
          type: AIRequestType.codeExplanation,
          prompt: 'Explain CRTP pattern',
        );
        expect(MobileAIManager.instance.isProcessing, isFalse);
      });

      test('totalTokensUsed accumulates across requests', () async {
        MobileAIManager.instance.clearHistory();
        await MobileAIManager.instance.sendRequest(
          type: AIRequestType.chat,
          prompt: 'A',
        );
        await MobileAIManager.instance.sendRequest(
          type: AIRequestType.chat,
          prompt: 'B',
        );
        expect(MobileAIManager.instance.totalTokensUsed, greaterThan(0));
        expect(MobileAIManager.instance.history.length, 2);
      });

      test('clearHistory resets conversation and token count', () async {
        await MobileAIManager.instance.sendRequest(
            type: AIRequestType.chat, prompt: 'test');
        MobileAIManager.instance.clearHistory();
        expect(MobileAIManager.instance.history, isEmpty);
        expect(MobileAIManager.instance.totalTokensUsed, 0);
      });
    });

    // ─── 2. Workflow Manager ─────────────────────────────────────────────
    group('WorkflowManager', () {
      late MobileWorkflow workflow;

      setUp(() {
        workflow = WorkflowManager.instance.createWorkflow(
          name: 'CI Pipeline',
          workspaceId: 'ws-nexus-remote-001',
          steps: [
            WorkflowStep(
              stepId: 'step-build',
              name: 'Build',
              requiresApproval: false,
            ),
            WorkflowStep(
              stepId: 'step-deploy',
              name: 'Deploy to Staging',
              requiresApproval: true,
            ),
          ],
        );
      });

      test('createWorkflow initialises with idle status', () {
        expect(workflow.status, WorkflowStatus.idle);
        expect(workflow.steps.length, 2);
        expect(workflow.currentStepIndex, 0);
      });

      test('startWorkflow transitions to awaitingApproval when step needs it', () async {
        // First step has no approval gate — second does.
        // Manually advance to step 1 to test approval gate.
        workflow.currentStepIndex = 1;
        final started = await WorkflowManager.instance.startWorkflow(workflow.workflowId);
        expect(started, isTrue);
        expect(workflow.status, WorkflowStatus.awaitingApproval);
      });

      test('pauseWorkflow transitions from running to paused', () async {
        workflow.status = WorkflowStatus.running; // simulate running
        final paused = WorkflowManager.instance.pauseWorkflow(workflow.workflowId);
        expect(paused, isTrue);
        expect(workflow.status, WorkflowStatus.paused);
      });

      test('resumeWorkflow restores running status', () {
        workflow.status = WorkflowStatus.paused;
        final resumed = WorkflowManager.instance.resumeWorkflow(workflow.workflowId);
        expect(resumed, isTrue);
        expect(workflow.status, WorkflowStatus.running);
      });

      test('cancelWorkflow sets cancelled status', () {
        final cancelled = WorkflowManager.instance.cancelWorkflow(workflow.workflowId);
        expect(cancelled, isTrue);
        expect(workflow.status, WorkflowStatus.cancelled);
      });

      test('approveCurrentStep advances workflow past approval gate', () {
        workflow.status = WorkflowStatus.awaitingApproval;
        workflow.currentStepIndex = 1; // deploy step requires approval
        final approved =
            WorkflowManager.instance.approveCurrentStep(workflow.workflowId);
        expect(approved, isTrue);
        // Both steps done → succeeded
        expect(workflow.status, WorkflowStatus.succeeded);
      });
    });

    // ─── 3. Task Manager ─────────────────────────────────────────────────
    group('TaskManager', () {
      setUp(() {
        for (final t in TaskManager.instance.tasks.toList()) {
          TaskManager.instance.deleteTask(t.taskId);
        }
      });

      test('createTask adds open task with correct priority', () {
        final task = TaskManager.instance.createTask(
          title: 'Fix null pointer in engine.cpp',
          description: 'Crash at line 42 — add null guard',
          priority: TaskPriority.critical,
          assigneeId: 'dev-alice',
          workspaceId: 'ws-nexus-remote-001',
        );
        expect(task.status, TaskStatus.open);
        expect(task.priority, TaskPriority.critical);
        expect(TaskManager.instance.openTasks.length, 1);
        expect(TaskManager.instance.criticalTasks.length, 1);
      });

      test('updateStatus moves task to inProgress', () {
        final task = TaskManager.instance.createTask(
          title: 'Refactor engine',
          description: '',
          priority: TaskPriority.high,
          assigneeId: 'dev-bob',
          workspaceId: 'ws-nexus-remote-001',
        );
        final updated = TaskManager.instance.updateStatus(
            task.taskId, TaskStatus.inProgress);
        expect(updated, isTrue);
        expect(TaskManager.instance.inProgressTasks.length, 1);
        expect(task.completedAt, isNull);
      });

      test('updateStatus to done sets completedAt timestamp', () {
        final task = TaskManager.instance.createTask(
          title: 'Write unit tests',
          description: '',
          priority: TaskPriority.medium,
          assigneeId: 'dev-alice',
          workspaceId: 'ws-nexus-remote-001',
        );
        TaskManager.instance.updateStatus(task.taskId, TaskStatus.done);
        expect(task.status, TaskStatus.done);
        expect(task.completedAt, isNotNull);
        expect(TaskManager.instance.completedCount, 1);
      });

      test('aiGenerated source correctly categorised', () {
        TaskManager.instance.createTask(
          title: 'AI: Add error handling to sync',
          description: 'AI detected missing error handling',
          priority: TaskPriority.high,
          assigneeId: 'dev-alice',
          workspaceId: 'ws-nexus-remote-001',
          source: TaskSource.aiGenerated,
        );
        expect(TaskManager.instance.aiGeneratedTasks.length, 1);
      });

      test('deleteTask removes task from list', () {
        final task = TaskManager.instance.createTask(
          title: 'Temp task',
          description: '',
          priority: TaskPriority.low,
          assigneeId: 'dev-x',
          workspaceId: 'ws-001',
        );
        expect(TaskManager.instance.totalCount, 1);
        final removed = TaskManager.instance.deleteTask(task.taskId);
        expect(removed, isTrue);
        expect(TaskManager.instance.totalCount, 0);
      });
    });

    // ─── 4. Performance Monitor ──────────────────────────────────────────
    group('PerformanceMonitor', () {
      setUp(() => PerformanceMonitor.instance.clearSnapshots());

      test('startMonitoring sets monitoringActive flag', () {
        PerformanceMonitor.instance.startMonitoring();
        expect(PerformanceMonitor.instance.monitoringActive, isTrue);
        PerformanceMonitor.instance.stopMonitoring();
      });

      test('captureSnapshot stores metrics with correct defaults', () {
        PerformanceMonitor.instance.startMonitoring();
        final snap = PerformanceMonitor.instance.captureSnapshot();
        expect(snap.cpuUsagePct, 18.4);
        expect(snap.memoryUsageMb, 142.0);
        expect(snap.batteryLevel, 78);
        expect(snap.isCharging, isFalse);
        expect(snap.aiResponseLatency.inMilliseconds, 38);
        expect(snap.syncQueueDepth, 0);
        expect(PerformanceMonitor.instance.snapshots.length, 1);
        expect(PerformanceMonitor.instance.latest, isNotNull);
      });

      test('captureSnapshot with custom values', () {
        final snap = PerformanceMonitor.instance.captureSnapshot(
          cpuUsagePct: 45.0,
          memoryUsageMb: 256.0,
          batteryLevel: 55,
          isCharging: true,
          networkKbps: 1024.0,
        );
        expect(snap.cpuUsagePct, 45.0);
        expect(snap.memoryUsageMb, 256.0);
        expect(snap.batteryLevel, 55);
        expect(snap.isCharging, isTrue);
      });

      test('averageCpuUsage aggregates multiple snapshots', () {
        PerformanceMonitor.instance.captureSnapshot(cpuUsagePct: 20.0);
        PerformanceMonitor.instance.captureSnapshot(cpuUsagePct: 40.0);
        expect(PerformanceMonitor.instance.averageCpuUsage, closeTo(30.0, 0.01));
      });

      test('averageMemoryMb aggregates correctly', () {
        PerformanceMonitor.instance.captureSnapshot(memoryUsageMb: 100.0);
        PerformanceMonitor.instance.captureSnapshot(memoryUsageMb: 200.0);
        expect(PerformanceMonitor.instance.averageMemoryMb, closeTo(150.0, 0.01));
      });

      test('clearSnapshots resets all data', () {
        PerformanceMonitor.instance.captureSnapshot();
        PerformanceMonitor.instance.clearSnapshots();
        expect(PerformanceMonitor.instance.snapshots, isEmpty);
        expect(PerformanceMonitor.instance.latest, isNull);
      });
    });
  });
}
