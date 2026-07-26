// test_milestone182_ios_companion.dart
// Milestone 182 — Nexus iOS Companion Platform Test Suite

import 'package:flutter_test/flutter_test.dart';
import 'package:nexus_mobile_companion/ios/ios_biometric_manager.dart';
import 'package:nexus_mobile_companion/ios/ios_keychain_manager.dart';
import 'package:nexus_mobile_companion/ios/ios_sync_manager.dart';
import 'package:nexus_mobile_companion/ios/ios_widget_manager.dart';
import 'package:nexus_mobile_companion/auth/authentication_manager.dart';

void main() {
  group('Milestone 182: Nexus iOS Companion Platform', () {

    // ─── 1. Biometric Manager (Face ID / Touch ID) ────────────────────────
    group('IOSBiometricManager', () {
      setUp(() => IOSBiometricManager.instance.resetAuthentication());

      test('detectBiometricType returns faceId for modern iPhones', () async {
        final type = await IOSBiometricManager.instance.detectBiometricType();
        expect(type, BiometricType.faceId);
        expect(IOSBiometricManager.instance.availableType, BiometricType.faceId);
      });

      test('authenticate returns true and sets isAuthenticated', () async {
        final result = await IOSBiometricManager.instance.authenticate(
          reason: 'Access Nexus IDE workspace',
        );
        expect(result, isTrue);
        expect(IOSBiometricManager.instance.isAuthenticated, isTrue);
      });

      test('biometricLogin returns valid CloudAccount', () async {
        final account = await IOSBiometricManager.instance.biometricLogin(
          email: 'ios-dev@nexus.io',
          encryptedToken: '[keychain-encrypted-token]',
          type: AccountType.enterprise,
        );
        expect(account, isNotNull);
        expect(account!.isLoggedIn, isTrue);
        expect(account.type, AccountType.enterprise);
        expect(account.email, 'ios-dev@nexus.io');
      });

      test('resetAuthentication clears isAuthenticated flag', () async {
        await IOSBiometricManager.instance.authenticate();
        expect(IOSBiometricManager.instance.isAuthenticated, isTrue);
        IOSBiometricManager.instance.resetAuthentication();
        expect(IOSBiometricManager.instance.isAuthenticated, isFalse);
      });
    });

    // ─── 2. Keychain Manager ──────────────────────────────────────────────
    group('IOSKeychainManager', () {
      setUp(() => IOSKeychainManager.instance.deleteAll());

      test('save and read round-trips value through Keychain', () async {
        await IOSKeychainManager.instance.save(
          key: 'nexus.auth.token',
          encryptedValue: 'enc:bearer:abc123',
        );
        final value =
            await IOSKeychainManager.instance.read('nexus.auth.token');
        expect(value, 'enc:bearer:abc123');
      });

      test('containsKey returns true after save', () async {
        await IOSKeychainManager.instance.save(
          key: 'nexus.account.email',
          encryptedValue: 'enc:dev@nexus.io',
        );
        expect(
          IOSKeychainManager.instance.containsKey('nexus.account.email'),
          isTrue,
        );
      });

      test('delete removes a specific key', () async {
        await IOSKeychainManager.instance.save(
          key: 'to-delete',
          encryptedValue: 'some-value',
        );
        final removed =
            await IOSKeychainManager.instance.delete('to-delete');
        expect(removed, isTrue);
        expect(IOSKeychainManager.instance.containsKey('to-delete'), isFalse);
      });

      test('deleteAll wipes all Keychain entries (remote logout)', () async {
        await IOSKeychainManager.instance.save(
            key: 'k1', encryptedValue: 'v1');
        await IOSKeychainManager.instance.save(
            key: 'k2', encryptedValue: 'v2');
        expect(IOSKeychainManager.instance.entryCount, 2);
        await IOSKeychainManager.instance.deleteAll();
        expect(IOSKeychainManager.instance.entryCount, 0);
      });

      test('read returns null for missing key', () async {
        final value = await IOSKeychainManager.instance.read('does-not-exist');
        expect(value, isNull);
      });
    });

    // ─── 3. iOS Sync Manager (BackgroundTasks, Handoff, Universal Links) ──
    group('IOSSyncManager', () {
      setUp(() => IOSSyncManager.instance.clearHistory());

      test('manual sync succeeds and records a SyncEvent', () async {
        final event = await IOSSyncManager.instance.syncWorkspace(
          'ws-nexus-remote-001',
          trigger: SyncTrigger.manual,
        );
        expect(event.succeeded, isTrue);
        expect(event.trigger, SyncTrigger.manual);
        expect(event.workspaceId, 'ws-nexus-remote-001');
        expect(IOSSyncManager.instance.syncHistory.length, 1);
        expect(IOSSyncManager.instance.backgroundSyncStatus, 'synced');
      });

      test('backgroundTask trigger records correct event type', () async {
        final event = await IOSSyncManager.instance.syncWorkspace(
          'ws-nexus-remote-001',
          trigger: SyncTrigger.backgroundTask,
        );
        expect(event.trigger, SyncTrigger.backgroundTask);
        expect(event.succeeded, isTrue);
      });

      test('handleUniversalLink opens workspace from nexus:// deep link', () async {
        final handled = await IOSSyncManager.instance
            .handleUniversalLink('nexus://workspace/ws-nexus-123');
        expect(handled, isTrue);
        expect(IOSSyncManager.instance.syncHistory.isNotEmpty, isTrue);
        expect(
          IOSSyncManager.instance.syncHistory.first.trigger,
          SyncTrigger.universalLink,
        );
      });

      test('handleHandoff routes activity to workspace sync', () async {
        final handled = await IOSSyncManager.instance.handleHandoff(
          'io.nexus.ide.workspace',
          'ws-nexus-handoff-001',
        );
        expect(handled, isTrue);
        expect(
          IOSSyncManager.instance.syncHistory.first.trigger,
          SyncTrigger.handoff,
        );
      });

      test('unrecognised Universal Link returns false', () async {
        final handled = await IOSSyncManager.instance
            .handleUniversalLink('https://example.com/unrelated');
        expect(handled, isFalse);
      });

      test('clearHistory resets sync log', () async {
        await IOSSyncManager.instance.syncWorkspace('ws-any');
        IOSSyncManager.instance.clearHistory();
        expect(IOSSyncManager.instance.syncHistory, isEmpty);
      });
    });

    // ─── 4. Widget & Siri Shortcuts Manager ──────────────────────────────
    group('IOSWidgetManager', () {
      setUp(() {
        // Reset state
        for (final w in IOSWidgetManager.instance.activeWidgets.toList()) {
          IOSWidgetManager.instance.removeWidget(w.widgetId);
        }
        for (final s in IOSWidgetManager.instance.shortcuts.toList()) {
          IOSWidgetManager.instance.removeShortcut(s.intentId);
        }
      });

      test('registerWidget creates widget with correct metadata', () {
        final widget = IOSWidgetManager.instance.registerWidget(
          workspaceId: 'ws-nexus-remote-001',
          workspaceName: 'nexus-cloud',
          size: WidgetSize.medium,
        );
        expect(widget.widgetId, isNotEmpty);
        expect(widget.workspaceName, 'nexus-cloud');
        expect(widget.buildStatus, 'passing');
        expect(widget.size, WidgetSize.medium);
        expect(IOSWidgetManager.instance.activeWidgets.length, 1);
      });

      test('multiple widget sizes can be registered', () {
        IOSWidgetManager.instance.registerWidget(
          workspaceId: 'ws-001',
          workspaceName: 'workspace-a',
          size: WidgetSize.small,
        );
        IOSWidgetManager.instance.registerWidget(
          workspaceId: 'ws-001',
          workspaceName: 'workspace-a',
          size: WidgetSize.large,
        );
        expect(IOSWidgetManager.instance.activeWidgets.length, 2);
      });

      test('removeWidget deletes the registered widget', () {
        final widget = IOSWidgetManager.instance.registerWidget(
          workspaceId: 'ws-rem-001',
          workspaceName: 'to-remove',
          size: WidgetSize.small,
        );
        final removed =
            IOSWidgetManager.instance.removeWidget(widget.widgetId);
        expect(removed, isTrue);
        expect(IOSWidgetManager.instance.activeWidgets, isEmpty);
      });

      test('donateShortcut creates Siri Shortcut with correct phrase', () {
        final shortcut = IOSWidgetManager.instance.donateShortcut(
          phrase: 'Start Nexus build',
          action: 'start_build',
          workspaceId: 'ws-nexus-remote-001',
        );
        expect(shortcut.intentId, isNotEmpty);
        expect(shortcut.phrase, 'Start Nexus build');
        expect(shortcut.action, 'start_build');
        expect(IOSWidgetManager.instance.shortcuts.length, 1);
      });

      test('multiple shortcuts can be donated for different actions', () {
        IOSWidgetManager.instance.donateShortcut(
          phrase: 'Check build status',
          action: 'check_status',
          workspaceId: 'ws-001',
        );
        IOSWidgetManager.instance.donateShortcut(
          phrase: 'Run tests',
          action: 'run_tests',
          workspaceId: 'ws-001',
        );
        expect(IOSWidgetManager.instance.shortcuts.length, 2);
      });

      test('removeShortcut removes donated intent', () {
        final s = IOSWidgetManager.instance.donateShortcut(
          phrase: 'Open dashboard',
          action: 'open_dashboard',
          workspaceId: 'ws-001',
        );
        final removed =
            IOSWidgetManager.instance.removeShortcut(s.intentId);
        expect(removed, isTrue);
        expect(IOSWidgetManager.instance.shortcuts, isEmpty);
      });
    });
  });
}
