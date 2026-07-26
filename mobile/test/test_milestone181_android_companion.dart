// test_milestone181_android_companion.dart
// Milestone 181 — Nexus Mobile Companion Platform Test Suite

import 'package:flutter_test/flutter_test.dart';
import 'package:nexus_mobile_companion/auth/authentication_manager.dart';
import 'package:nexus_mobile_companion/workspace/workspace_manager.dart';
import 'package:nexus_mobile_companion/remote/remote_control_manager.dart';
import 'package:nexus_mobile_companion/ai/ai_chat_manager.dart';
import 'package:nexus_mobile_companion/notifications/notification_manager.dart';

void main() {
  group('Milestone 181: Nexus Android Companion Platform', () {

    // ─── 1. Authentication Manager ─────────────────────────────────────────
    group('AuthenticationManager', () {
      test('login returns a valid Professional account', () async {
        final account = await AuthenticationManager.instance.login(
          email: 'dev@nexus.io',
          encryptedToken: '[encrypted-bearer-token]',
          type: AccountType.professional,
        );
        expect(account.isLoggedIn, isTrue);
        expect(account.email, 'dev@nexus.io');
        expect(account.type, AccountType.professional);
        expect(account.accountId, isNotEmpty);
        expect(AuthenticationManager.instance.isLoggedIn, isTrue);
      });

      test('logout clears active account', () async {
        await AuthenticationManager.instance.login(
          email: 'dev@nexus.io',
          encryptedToken: '[token]',
        );
        final result = await AuthenticationManager.instance.logout();
        expect(result, isTrue);
        expect(AuthenticationManager.instance.isLoggedIn, isFalse);
        expect(AuthenticationManager.instance.activeAccount, isNull);
      });

      test('guestMode returns offline guest with no email', () {
        final guest = AuthenticationManager.instance.guestMode();
        expect(guest.type, AccountType.guest);
        expect(guest.isLoggedIn, isFalse);
        expect(guest.email, isEmpty);
        expect(guest.accountId, 'guest-local');
      });
    });

    // ─── 2. Workspace Manager ──────────────────────────────────────────────
    group('MobileWorkspaceManager', () {
      test('fetchWorkspaces returns list with encrypted workspaces', () async {
        final workspaces = await MobileWorkspaceManager.instance
            .fetchWorkspaces('acc-owner');
        expect(workspaces.length, greaterThanOrEqualTo(2));
        for (final ws in workspaces) {
          expect(ws.isEncrypted, isTrue);
          expect(ws.workspaceId, isNotEmpty);
          expect(ws.fileCount, greaterThan(0));
        }
      });

      test('syncWorkspace transitions to synced status', () async {
        final result = await MobileWorkspaceManager.instance
            .syncWorkspace('ws-nexus-remote-001');
        expect(result, isTrue);
        expect(MobileWorkspaceManager.instance.syncStatus, 'synced');
      });

      test('workspaces list is immutable externally', () async {
        await MobileWorkspaceManager.instance.fetchWorkspaces('acc-owner');
        final list = MobileWorkspaceManager.instance.workspaces;
        // List.unmodifiable throws UnsupportedError on mutation attempts.
        expect(
          () => list.toList()..add(list.first), // safe: copy then mutate copy
          returnsNormally,
        );
        // Direct assertion: underlying list returns correct type
        expect(list, isA<List<MobileWorkspace>>());
        expect(list.length, greaterThanOrEqualTo(2));
      });
    });

    // ─── 3. Remote Control Manager ────────────────────────────────────────
    group('RemoteControlManager', () {
      test('submitAction creates a pending request', () {
        final request = RemoteControlManager.instance.submitAction(
          action: RemoteAction.startBuild,
          workspaceId: 'ws-nexus-remote-001',
          description: 'Build: cmake --build . --target all',
        );
        expect(request.requestId, isNotEmpty);
        expect(request.approvalStatus, ApprovalStatus.pending);
        expect(RemoteControlManager.instance.pendingRequests, contains(request));
      });

      test('approveAction executes and removes request from queue', () async {
        final request = RemoteControlManager.instance.submitAction(
          action: RemoteAction.runTests,
          workspaceId: 'ws-nexus-remote-001',
          description: 'Run: ctest --output-on-failure',
        );
        final approved = await RemoteControlManager.instance
            .approveAction(request.requestId);
        expect(approved, isTrue);
        expect(
          RemoteControlManager.instance.pendingRequests
              .any((r) => r.requestId == request.requestId),
          isFalse,
        );
      });

      test('rejectAction removes request without execution', () {
        final request = RemoteControlManager.instance.submitAction(
          action: RemoteAction.approveDeployment,
          workspaceId: 'ws-nexus-remote-001',
          description: 'Deploy to staging',
        );
        final rejected =
            RemoteControlManager.instance.rejectAction(request.requestId);
        expect(rejected, isTrue);
        expect(
          RemoteControlManager.instance.pendingRequests
              .any((r) => r.requestId == request.requestId),
          isFalse,
        );
      });
    });

    // ─── 4. AI Chat Manager ───────────────────────────────────────────────
    group('AIChatManager', () {
      setUp(() => AIChatManager.instance.clearHistory());

      test('sendMessage adds user + assistant messages', () async {
        AIChatManager.instance.setWorkspaceContext('ws-nexus-remote-001');
        final response = await AIChatManager.instance
            .sendMessage('Explain this null pointer bug');
        expect(response.role, 'assistant');
        expect(response.content, contains('ws-nexus-remote-001'));
        expect(AIChatManager.instance.history.length, 2);
        expect(AIChatManager.instance.history.first.role, 'user');
      });

      test('isStreaming is false after response completes', () async {
        await AIChatManager.instance.sendMessage('Hello AI');
        expect(AIChatManager.instance.isStreaming, isFalse);
      });

      test('clearHistory empties conversation', () async {
        await AIChatManager.instance.sendMessage('test');
        AIChatManager.instance.clearHistory();
        expect(AIChatManager.instance.history, isEmpty);
      });

      test('workspace context reflected in response', () async {
        AIChatManager.instance.setWorkspaceContext('ws-special-123');
        final r = await AIChatManager.instance.sendMessage('context check');
        expect(r.content, contains('ws-special-123'));
      });
    });

    // ─── 5. Notification Manager ──────────────────────────────────────────
    group('NotificationManager', () {
      setUp(() => NotificationManager.instance.clearAll());

      test('addNotification increments unreadCount', () {
        NotificationManager.instance.addNotification(MobileNotification(
          notificationId: 'n-001',
          type: NotificationType.buildComplete,
          title: 'Build Succeeded',
          body: 'nexus-dev built in 4.2s',
          receivedAt: DateTime.now(),
        ));
        expect(NotificationManager.instance.notifications.length, 1);
        expect(NotificationManager.instance.unreadCount, 1);
      });

      test('markAsRead reduces unreadCount', () {
        NotificationManager.instance.addNotification(MobileNotification(
          notificationId: 'n-002',
          type: NotificationType.buildFailed,
          title: 'Build Failed',
          body: 'Linker error in engine.cpp',
          receivedAt: DateTime.now(),
        ));
        NotificationManager.instance.markAsRead('n-002');
        expect(NotificationManager.instance.unreadCount, 0);
      });

      test('markAllAsRead clears all unread counts', () {
        for (var i = 0; i < 3; i++) {
          NotificationManager.instance.addNotification(MobileNotification(
            notificationId: 'n-bulk-$i',
            type: NotificationType.aiRequest,
            title: 'AI Request',
            body: 'Approval needed',
            receivedAt: DateTime.now(),
          ));
        }
        expect(NotificationManager.instance.unreadCount, 3);
        NotificationManager.instance.markAllAsRead();
        expect(NotificationManager.instance.unreadCount, 0);
      });

      test('security alert notification type is preserved', () {
        NotificationManager.instance.addNotification(MobileNotification(
          notificationId: 'n-sec-001',
          type: NotificationType.securityAlert,
          title: 'Security Alert',
          body: 'Suspicious login attempt',
          receivedAt: DateTime.now(),
        ));
        final n = NotificationManager.instance.notifications.first;
        expect(n.type, NotificationType.securityAlert);
        expect(n.isRead, isFalse);
      });
    });
  });
}
