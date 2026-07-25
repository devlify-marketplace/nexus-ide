/**
 * @nexus/os — Native Desktop Engine
 */

export interface WindowLayout {
  windowId: string;
  title: string;
  width: number;
  height: number;
  targetFps: number;
  gpuAccelerated: boolean;
}

export class NativeDesktopEngine {
  createWindow(title: string, width = 1920, height = 1080): WindowLayout {
    return {
      windowId: `win-${Date.now()}`,
      title,
      width,
      height,
      targetFps: 120,
      gpuAccelerated: true,
    };
  }
}
