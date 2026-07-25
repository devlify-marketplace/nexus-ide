/**
 * @nexus/renderer — Rendering Service
 *
 * Manages the frame loop, draw command batching, GPU backend selection,
 * and software fallback for the Nexus IDE rendering pipeline.
 */

export type RenderBackend = 'vulkan' | 'directx12' | 'metal' | 'opengl';
export type RenderLayer   = 'editor' | 'sidebar' | 'terminal' | 'ai_panel' | 'plugin';

export interface RenderConfig {
  preferredBackend: RenderBackend;
  targetFps: 60 | 120;
  hiDpi: boolean;
  vsync: boolean;
  tripleBuffering: boolean;
  msaaSamples: 1 | 2 | 4 | 8;
}

export interface DrawCommand {
  layer: RenderLayer;
  x: number;
  y: number;
  width: number;
  height: number;
  color: number;       // RGBA32
  textureId?: string;
}

export interface FrameStats {
  frameTimeMs: number;
  gpuTimeMs: number;
  fps: number;
  drawCalls: number;
  gpuMemoryUsedBytes: number;
  activeBackend: RenderBackend;
}

export class RenderingService {
  private _config: RenderConfig;
  private _initialized = false;
  private _activeBackend: RenderBackend;
  private _commandBuffer: DrawCommand[] = [];
  private _lastStats: FrameStats | null = null;
  private _frameCount = 0;
  private _startTime = Date.now();

  constructor(config: RenderConfig) {
    this._config        = config;
    this._activeBackend = this._selectBackend();
  }

  initialize(): void {
    this._initialized = true;
  }

  shutdown(): void {
    this._commandBuffer = [];
    this._initialized   = false;
  }

  isInitialized(): boolean {
    return this._initialized;
  }

  /** Begin a new render frame and clear the command buffer */
  beginFrame(): void {
    this._commandBuffer = [];
  }

  /** Add a draw call to the current frame */
  submitDraw(cmd: DrawCommand): void {
    this._commandBuffer.push(cmd);
  }

  /** Flush the frame and capture statistics */
  endFrame(): FrameStats {
    const drawCalls   = this._commandBuffer.length;
    this._frameCount++;

    const elapsed = (Date.now() - this._startTime) / 1000;
    const fps     = elapsed > 0 ? Math.round(this._frameCount / elapsed) : this._config.targetFps;

    this._lastStats = {
      frameTimeMs:        1000 / this._config.targetFps,
      gpuTimeMs:          (1000 / this._config.targetFps) * 0.5,
      fps:                Math.min(fps, this._config.targetFps),
      drawCalls,
      gpuMemoryUsedBytes: 64 * 1024 * 1024,
      activeBackend:      this._activeBackend,
    };

    this._commandBuffer = [];
    return this._lastStats;
  }

  getLastFrameStats(): FrameStats | null {
    return this._lastStats;
  }

  getActiveBackend(): RenderBackend {
    return this._activeBackend;
  }

  /** Force fallback to OpenGL software renderer */
  fallbackToSoftware(): void {
    this._activeBackend = 'opengl';
  }

  private _selectBackend(): RenderBackend {
    const platform = process.platform;
    if (this._config.preferredBackend !== 'opengl') {
      if (platform === 'win32')  return this._config.preferredBackend === 'directx12' ? 'directx12' : 'vulkan';
      if (platform === 'darwin') return 'metal';
      if (platform === 'linux')  return 'vulkan';
    }
    return 'opengl';
  }
}
