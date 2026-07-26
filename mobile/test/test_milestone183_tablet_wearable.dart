// test_milestone183_tablet_wearable.dart
// Milestone 183 — Universal Tablet & Wearable Companion Test Suite

import 'package:flutter_test/flutter_test.dart';
import 'package:nexus_mobile_companion/tablet/adaptive_layout_manager.dart';
import 'package:nexus_mobile_companion/wearables/wearable_manager.dart';
import 'package:nexus_mobile_companion/shared/remote_approval_manager.dart';
import 'package:nexus_mobile_companion/shared/universal_sync_manager.dart';

void main() {
  group('Milestone 183: Nexus Universal Tablet & Wearable Companion', () {

    // ─── 1. Adaptive Layout Manager ──────────────────────────────────────
    group('AdaptiveLayoutManager', () {
      test('phone width (<600dp) → single panel layout', () {
        final layout = AdaptiveLayoutManager.instance.computeLayout(
          screenWidthDp: 412,
          orientation: Orientation.portrait,
        );
        expect(layout.deviceClass, DeviceClass.phone);
        expect(layout.mode, LayoutMode.singlePanel);
        expect(layout.panelCount, 1);
        expect(layout.supportsSplitScreen, isFalse);
        expect(layout.supportsMouseInput, isFalse);
      });

      test('foldable width (480–600dp) → dual panel', () {
        final layout = AdaptiveLayoutManager.instance.computeLayout(
          screenWidthDp: 520,
          orientation: Orientation.landscape,
        );
        expect(layout.deviceClass, DeviceClass.foldable);
        expect(layout.mode, LayoutMode.dualPanel);
        expect(layout.panelCount, 2);
        expect(layout.supportsSplitScreen, isTrue);
        expect(layout.supportsDragAndDrop, isTrue);
      });

      test('tablet landscape (≥600dp) → dual panel with full input support', () {
        final layout = AdaptiveLayoutManager.instance.computeLayout(
          screenWidthDp: 1024,
          orientation: Orientation.landscape,
        );
        expect(layout.deviceClass, DeviceClass.largeScreen);
        expect(layout.mode, LayoutMode.dualPanel);
        expect(layout.panelCount, 2);
        expect(layout.supportsMouseInput, isTrue);
        expect(layout.supportsStylusInput, isTrue);
        expect(layout.supportsKeyboardShortcuts, isTrue);
        expect(layout.supportsDragAndDrop, isTrue);
      });

      test('external display (≥1280dp) → tri panel', () {
        final layout = AdaptiveLayoutManager.instance.computeLayout(
          screenWidthDp: 1440,
          orientation: Orientation.landscape,
        );
        expect(layout.deviceClass, DeviceClass.externalDisplay);
        expect(layout.mode, LayoutMode.triPanel);
        expect(layout.panelCount, 3);
        expect(layout.supportsSplitScreen, isTrue);
      });

      test('tablet portrait (600–840dp) → single panel', () {
        final layout = AdaptiveLayoutManager.instance.computeLayout(
          screenWidthDp: 720,
          orientation: Orientation.portrait,
        );
        expect(layout.deviceClass, DeviceClass.tablet);
        expect(layout.mode, LayoutMode.singlePanel);
        expect(layout.panelCount, 1);
      });

      test('currentLayout is updated after compute', () {
        AdaptiveLayoutManager.instance.computeLayout(
          screenWidthDp: 900,
          orientation: Orientation.landscape,
        );
        expect(AdaptiveLayoutManager.instance.currentLayout, isNotNull);
      });
    });

    // ─── 2. Wearable Manager ─────────────────────────────────────────────
    group('WearableManager', () {
      setUp(() {
        for (final d in WearableManager.instance.pairedDevices.toList()) {
          WearableManager.instance.unpairDevice(d.deviceId);
        }
        WearableManager.instance.clearDelivered();
      });

      test('pairDevice adds Wear OS watch to paired list', () {
        final device = WearableManager.instance.pairDevice(
          deviceId: 'wear-os-pixel-watch-001',
          deviceName: 'Pixel Watch 3',
          platform: WearablePlatform.wearOs,
          batteryLevel: 85,
        );
        expect(device.platform, WearablePlatform.wearOs);
        expect(device.isConnected, isTrue);
        expect(device.batteryLevel, 85);
        expect(WearableManager.instance.connectedDeviceCount, 1);
      });

      test('pairDevice adds Apple Watch to paired list', () {
        WearableManager.instance.pairDevice(
          deviceId: 'apple-watch-ultra-001',
          deviceName: 'Apple Watch Ultra 2',
          platform: WearablePlatform.appleWatch,
          batteryLevel: 72,
        );
        expect(WearableManager.instance.pairedDevices.length, 1);
        expect(
          WearableManager.instance.pairedDevices.first.platform,
          WearablePlatform.appleWatch,
        );
      });

      test('unpairDevice removes watch from paired list', () {
        WearableManager.instance.pairDevice(
          deviceId: 'temp-device-001',
          deviceName: 'Temp Watch',
          platform: WearablePlatform.wearOs,
          batteryLevel: 100,
        );
        final removed =
            WearableManager.instance.unpairDevice('temp-device-001');
        expect(removed, isTrue);
        expect(WearableManager.instance.pairedDevices, isEmpty);
      });

      test('pushNotification delivers to wearable notification list', () async {
        const notification = WearableNotification(
          notificationId: 'notif-build-001',
          title: 'Build Succeeded',
          body: 'nexus-dev built in 4.2s',
          priority: WearableNotificationPriority.normal,
        );
        final result =
            await WearableManager.instance.pushNotification(notification);
        expect(result, isTrue);
        expect(WearableManager.instance.deliveredNotifications.length, 1);
        expect(
          WearableManager.instance.deliveredNotifications.first.notificationId,
          'notif-build-001',
        );
      });

      test('pushApprovalRequest marks requiresApproval true with action payload', () async {
        final result = await WearableManager.instance.pushApprovalRequest(
          requestId: 'req-deploy-staging-001',
          title: 'Approve Deployment?',
          body: 'Deploy nexus-dev to staging environment',
        );
        expect(result, isTrue);
        final n = WearableManager.instance.deliveredNotifications.first;
        expect(n.requiresApproval, isTrue);
        expect(n.priority, WearableNotificationPriority.urgent);
        expect(n.actionPayload, contains('approve'));
        expect(n.actionPayload, contains('reject'));
      });
    });

    // ─── 3. Remote Approval Manager ──────────────────────────────────────
    group('RemoteApprovalManager', () {
      test('createRequest adds a pending approval', () {
        final req = RemoteApprovalManager.instance.createRequest(
          title: 'Approve AI Refactor',
          description: 'AI wants to refactor engine.cpp — approve?',
          workspaceId: 'ws-nexus-remote-001',
          initiatedFrom: ApprovalChannel.wearable,
        );
        expect(req.requestId, isNotEmpty);
        expect(req.outcome, ApprovalOutcome.pending);
        expect(req.initiatedFrom, ApprovalChannel.wearable);
        expect(RemoteApprovalManager.instance.pendingCount, greaterThan(0));
      });

      test('approve from tablet resolves request correctly', () async {
        final req = RemoteApprovalManager.instance.createRequest(
          title: 'Deploy to Production',
          description: 'Deploy v1.2.0 to prod',
          workspaceId: 'ws-nexus-remote-001',
          initiatedFrom: ApprovalChannel.phone,
        );
        final approved = await RemoteApprovalManager.instance.approve(
          req.requestId,
          from: ApprovalChannel.tablet,
        );
        expect(approved, isTrue);
        // approved request is no longer in pendingRequests
        expect(
          RemoteApprovalManager.instance.pendingRequests
              .any((r) => r.requestId == req.requestId),
          isFalse,
        );
      });

      test('reject from wearable removes request from pending queue', () {
        final req = RemoteApprovalManager.instance.createRequest(
          title: 'Merge PR #42',
          description: 'Merge feature/wearable into main',
          workspaceId: 'ws-nexus-remote-001',
        );
        final rejected = RemoteApprovalManager.instance.reject(
          req.requestId,
          from: ApprovalChannel.wearable,
        );
        expect(rejected, isTrue);
        expect(
          RemoteApprovalManager.instance.pendingRequests
              .any((r) => r.requestId == req.requestId),
          isFalse,
        );
      });
    });

    // ─── 4. Universal Sync Manager ───────────────────────────────────────
    group('UniversalSyncManager', () {
      setUp(() => UniversalSyncManager.instance.clearLog());

      test('syncEntity records a successful sync entry', () async {
        final record = await UniversalSyncManager.instance.syncEntity(
          entityType: SyncEntityType.notification,
          entityId: 'notif-build-001',
          fromDevice: 'tablet',
        );
        expect(record.succeeded, isTrue);
        expect(record.entityType, SyncEntityType.notification);
        expect(record.fromDevice, 'tablet');
        expect(UniversalSyncManager.instance.totalSyncCount, 1);
        expect(UniversalSyncManager.instance.successfulSyncCount, 1);
      });

      test('isSyncing is false after entity sync completes', () async {
        await UniversalSyncManager.instance.syncEntity(
          entityType: SyncEntityType.workspace,
          entityId: 'ws-nexus-remote-001',
        );
        expect(UniversalSyncManager.instance.isSyncing, isFalse);
      });

      test('runFullSync syncs all 5 entity types', () async {
        final records = await UniversalSyncManager.instance.runFullSync(
          fromDevice: 'tablet',
        );
        expect(records.length, SyncEntityType.values.length);
        final types = records.map((r) => r.entityType).toSet();
        for (final type in SyncEntityType.values) {
          expect(types, contains(type));
        }
        expect(
          records.every((r) => r.succeeded),
          isTrue,
        );
      });

      test('bidirectional direction is default for entity sync', () async {
        final r = await UniversalSyncManager.instance.syncEntity(
          entityType: SyncEntityType.aiConversation,
          entityId: 'conv-ai-001',
        );
        expect(r.direction, SyncDirection.bidirectional);
      });

      test('clearLog resets sync history', () async {
        await UniversalSyncManager.instance.syncEntity(
          entityType: SyncEntityType.settings,
          entityId: 'settings-global',
        );
        UniversalSyncManager.instance.clearLog();
        expect(UniversalSyncManager.instance.syncLog, isEmpty);
        expect(UniversalSyncManager.instance.totalSyncCount, 0);
      });
    });
  });
}
