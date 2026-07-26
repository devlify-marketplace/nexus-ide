// notification_manager.dart
// Milestone 181 — Nexus Mobile Companion: Push Notification Management

import 'package:flutter/foundation.dart';

enum NotificationType {
  buildComplete,
  buildFailed,
  deploymentComplete,
  deploymentFailed,
  securityAlert,
  aiRequest,
  gitRequest,
  workspaceUpdate,
}

class MobileNotification {
  final String notificationId;
  final NotificationType type;
  final String title;
  final String body;
  final DateTime receivedAt;
  bool isRead;

  MobileNotification({
    required this.notificationId,
    required this.type,
    required this.title,
    required this.body,
    required this.receivedAt,
    this.isRead = false,
  });
}

class NotificationManager extends ChangeNotifier {
  static final NotificationManager _instance = NotificationManager._();
  static NotificationManager get instance => _instance;
  NotificationManager._();

  final List<MobileNotification> _notifications = [];
  List<MobileNotification> get notifications => List.unmodifiable(_notifications);
  int get unreadCount => _notifications.where((n) => !n.isRead).length;

  void addNotification(MobileNotification notification) {
    _notifications.insert(0, notification); // newest first
    notifyListeners();
  }

  bool markAsRead(String notificationId) {
    final n = _notifications
        .where((n) => n.notificationId == notificationId)
        .firstOrNull;
    if (n == null) return false;
    n.isRead = true;
    notifyListeners();
    return true;
  }

  void markAllAsRead() {
    for (final n in _notifications) {
      n.isRead = true;
    }
    notifyListeners();
  }

  void clearAll() {
    _notifications.clear();
    notifyListeners();
  }
}
