/**
 * @nexus/xr — Spatial Tracker & Controller Input
 */

export interface SpatialPose {
  position: { x: number; y: number; z: number };
  orientation: { x: number; y: number; z: number; w: number };
}

export interface HandTrackingData {
  leftHandPinch: boolean;
  rightHandPinch: boolean;
}

export class SpatialTracker {
  getHeadPose(): SpatialPose {
    return {
      position: { x: 0, y: 1.6, z: 0 },
      orientation: { x: 0, y: 0, z: 0, w: 1 },
    };
  }

  getHandTracking(): HandTrackingData {
    return { leftHandPinch: false, rightHandPinch: true };
  }
}
