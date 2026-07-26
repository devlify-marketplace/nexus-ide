// ios_widget_manager.dart
// Milestone 182 — Nexus iOS Companion: WidgetKit & Siri Shortcuts Integration
// Provides workspace status widgets and App Intents for Siri voice control.

import 'package:flutter/foundation.dart';

enum WidgetSize { small, medium, large }

class WorkspaceWidget {
  final String widgetId;
  final String workspaceName;
  final String buildStatus;   // 'passing', 'failing', 'building'
  final String branchName;
  final int unreadNotifications;
  final WidgetSize size;
  final DateTime updatedAt;

  const WorkspaceWidget({
    required this.widgetId,
    required this.workspaceName,
    required this.buildStatus,
    required this.branchName,
    required this.unreadNotifications,
    required this.size,
    required this.updatedAt,
  });
}

class SiriShortcut {
  final String intentId;
  final String phrase;      // user-invokable Siri phrase
  final String action;      // "start_build", "check_status"
  final String workspaceId;

  const SiriShortcut({
    required this.intentId,
    required this.phrase,
    required this.action,
    required this.workspaceId,
  });
}

class IOSWidgetManager extends ChangeNotifier {
  static final IOSWidgetManager _instance = IOSWidgetManager._();
  static IOSWidgetManager get instance => _instance;
  IOSWidgetManager._();

  final List<WorkspaceWidget> _activeWidgets = [];
  List<WorkspaceWidget> get activeWidgets => List.unmodifiable(_activeWidgets);

  final List<SiriShortcut> _shortcuts = [];
  List<SiriShortcut> get shortcuts => List.unmodifiable(_shortcuts);

  /// Register a workspace status widget for the Home Screen / Lock Screen.
  WorkspaceWidget registerWidget({
    required String workspaceId,
    required String workspaceName,
    required WidgetSize size,
  }) {
    // Production: use WidgetKit timeline provider via method channel
    final widget = WorkspaceWidget(
      widgetId: 'widget-$workspaceId-${size.name}',
      workspaceName: workspaceName,
      buildStatus: 'passing',
      branchName: 'main',
      unreadNotifications: 0,
      size: size,
      updatedAt: DateTime.now(),
    );
    _activeWidgets.add(widget);
    notifyListeners();
    return widget;
  }

  /// Donate a Siri Shortcut so the user can invoke it by voice.
  SiriShortcut donateShortcut({
    required String phrase,
    required String action,
    required String workspaceId,
  }) {
    // Production: INVoiceShortcutCenter.donate(INShortcut(...))
    final shortcut = SiriShortcut(
      intentId: 'intent-${action}-${workspaceId.hashCode.abs()}',
      phrase: phrase,
      action: action,
      workspaceId: workspaceId,
    );
    _shortcuts.add(shortcut);
    notifyListeners();
    return shortcut;
  }

  bool removeWidget(String widgetId) {
    final before = _activeWidgets.length;
    _activeWidgets.removeWhere((w) => w.widgetId == widgetId);
    final removed = _activeWidgets.length < before;
    if (removed) notifyListeners();
    return removed;
  }

  bool removeShortcut(String intentId) {
    final before = _shortcuts.length;
    _shortcuts.removeWhere((s) => s.intentId == intentId);
    final removed = _shortcuts.length < before;
    if (removed) notifyListeners();
    return removed;
  }
}
