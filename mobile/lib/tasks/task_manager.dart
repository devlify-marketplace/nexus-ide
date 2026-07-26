// task_manager.dart
// Milestone 184 — Nexus Mobile Productivity: Engineering Task Management
// Handles assigned tasks, AI-generated tasks, sprint overview, and issue tracking.

import 'package:flutter/foundation.dart';

enum TaskPriority { critical, high, medium, low }
enum TaskStatus { open, inProgress, inReview, done, cancelled }
enum TaskSource { manual, aiGenerated, issueTracker, sprintBoard }

class DeveloperTask {
  final String taskId;
  final String title;
  final String description;
  final TaskPriority priority;
  TaskStatus status;
  final TaskSource source;
  final String assigneeId;
  final String workspaceId;
  final DateTime createdAt;
  DateTime? completedAt;

  DeveloperTask({
    required this.taskId,
    required this.title,
    required this.description,
    required this.priority,
    required this.status,
    required this.source,
    required this.assigneeId,
    required this.workspaceId,
    required this.createdAt,
    this.completedAt,
  });
}

class TaskManager extends ChangeNotifier {
  static final TaskManager _instance = TaskManager._();
  static TaskManager get instance => _instance;
  TaskManager._();

  final List<DeveloperTask> _tasks = [];
  List<DeveloperTask> get tasks => List.unmodifiable(_tasks);

  List<DeveloperTask> get openTasks =>
      _tasks.where((t) => t.status == TaskStatus.open).toList();
  List<DeveloperTask> get inProgressTasks =>
      _tasks.where((t) => t.status == TaskStatus.inProgress).toList();
  List<DeveloperTask> get criticalTasks =>
      _tasks.where((t) => t.priority == TaskPriority.critical).toList();
  List<DeveloperTask> get aiGeneratedTasks =>
      _tasks.where((t) => t.source == TaskSource.aiGenerated).toList();

  DeveloperTask createTask({
    required String title,
    required String description,
    required TaskPriority priority,
    required String assigneeId,
    required String workspaceId,
    TaskSource source = TaskSource.manual,
  }) {
    final task = DeveloperTask(
      taskId: 'task-${title.hashCode.abs()}-${DateTime.now().millisecondsSinceEpoch}',
      title: title,
      description: description,
      priority: priority,
      status: TaskStatus.open,
      source: source,
      assigneeId: assigneeId,
      workspaceId: workspaceId,
      createdAt: DateTime.now(),
    );
    _tasks.add(task);
    notifyListeners();
    return task;
  }

  bool updateStatus(String taskId, TaskStatus newStatus) {
    final task = _findTask(taskId);
    if (task == null) return false;
    task.status = newStatus;
    if (newStatus == TaskStatus.done) {
      task.completedAt = DateTime.now();
    }
    notifyListeners();
    return true;
  }

  bool deleteTask(String taskId) {
    final before = _tasks.length;
    _tasks.removeWhere((t) => t.taskId == taskId);
    final removed = _tasks.length < before;
    if (removed) notifyListeners();
    return removed;
  }

  DeveloperTask? _findTask(String id) =>
      _tasks.where((t) => t.taskId == id).firstOrNull;

  int get totalCount => _tasks.length;
  int get completedCount =>
      _tasks.where((t) => t.status == TaskStatus.done).length;
}
