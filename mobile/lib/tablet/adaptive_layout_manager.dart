// adaptive_layout_manager.dart
// Milestone 183 — Nexus Universal Mobile: Adaptive Layout & Large-Screen Support
// Drives responsive panel configuration for phones, tablets, foldables,
// and external displays — single source of truth for layout breakpoints.

import 'package:flutter/foundation.dart';

enum DeviceClass { phone, tablet, foldable, largeScreen, externalDisplay }
enum LayoutMode { singlePanel, dualPanel, triPanel, floatingWindows }
enum Orientation { portrait, landscape }

class LayoutConfiguration {
  final DeviceClass deviceClass;
  final LayoutMode mode;
  final Orientation orientation;
  final bool supportsMouseInput;
  final bool supportsStylusInput;
  final bool supportsKeyboardShortcuts;
  final bool supportsDragAndDrop;
  final bool supportsSplitScreen;
  final int panelCount;

  const LayoutConfiguration({
    required this.deviceClass,
    required this.mode,
    required this.orientation,
    required this.supportsMouseInput,
    required this.supportsStylusInput,
    required this.supportsKeyboardShortcuts,
    required this.supportsDragAndDrop,
    required this.supportsSplitScreen,
    required this.panelCount,
  });
}

class AdaptiveLayoutManager extends ChangeNotifier {
  static final AdaptiveLayoutManager _instance = AdaptiveLayoutManager._();
  static AdaptiveLayoutManager get instance => _instance;
  AdaptiveLayoutManager._();

  LayoutConfiguration? _currentLayout;
  LayoutConfiguration? get currentLayout => _currentLayout;

  /// Compute the optimal layout given screen width in logical pixels.
  LayoutConfiguration computeLayout({
    required double screenWidthDp,
    required Orientation orientation,
  }) {
    final DeviceClass deviceClass;
    final LayoutMode mode;
    final int panelCount;

    if (screenWidthDp >= 1280) {
      deviceClass = DeviceClass.externalDisplay;
      mode = LayoutMode.triPanel;
      panelCount = 3;
    } else if (screenWidthDp >= 840) {
      deviceClass = DeviceClass.largeScreen;
      mode = LayoutMode.dualPanel;
      panelCount = 2;
    } else if (screenWidthDp >= 600) {
      deviceClass = DeviceClass.tablet;
      mode = orientation == Orientation.landscape
          ? LayoutMode.dualPanel
          : LayoutMode.singlePanel;
      panelCount = orientation == Orientation.landscape ? 2 : 1;
    } else if (screenWidthDp >= 480) {
      deviceClass = DeviceClass.foldable;
      mode = LayoutMode.dualPanel;
      panelCount = 2;
    } else {
      deviceClass = DeviceClass.phone;
      mode = LayoutMode.singlePanel;
      panelCount = 1;
    }

    final config = LayoutConfiguration(
      deviceClass: deviceClass,
      mode: mode,
      orientation: orientation,
      supportsMouseInput: deviceClass != DeviceClass.phone,
      supportsStylusInput: deviceClass != DeviceClass.phone,
      supportsKeyboardShortcuts: deviceClass != DeviceClass.phone,
      supportsDragAndDrop: deviceClass != DeviceClass.phone,
      supportsSplitScreen: panelCount >= 2,
      panelCount: panelCount,
    );
    _currentLayout = config;
    notifyListeners();
    return config;
  }
}
