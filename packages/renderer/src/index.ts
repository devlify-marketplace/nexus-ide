/**
 * @nexus/renderer — Native Rendering Engine Orchestrator
 *
 * Central entry point wiring together the rendering pipeline, GPU backend,
 * AI compute, hardware detection, platform OS integration, animations,
 * accessibility, resource monitoring, caching, and crash diagnostics.
 */

import { RenderingService, RenderConfig }       from './services/rendering';
import { GpuService }                            from './services/gpu';
import { ComputeService, ComputeBackend }        from './services/compute';
import { HardwareDetectionService }              from './services/hardware-detection';
import { PlatformService }                       from './services/platform';
import { AnimationService }                      from './services/animation';
import { AccessibilityService }                  from './services/accessibility';
import { ResourceMonitorService }                from './services/resource-monitor';
import { RenderCacheService }                    from './services/render-cache';
import { DiagnosticsService }                    from './services/diagnostics';

export * from './services/rendering';
export * from './services/gpu';
export * from './services/compute';
export * from './services/hardware-detection';
export * from './services/platform';
export * from './services/animation';
export * from './services/accessibility';
export * from './services/resource-monitor';
export * from './services/render-cache';
export * from './services/diagnostics';

export interface RendererServiceOptions {
  renderConfig?: Partial<RenderConfig>;
  computeBackend?: ComputeBackend;
  cacheBudgetBytes?: number;
  diagnosticsDir: string;
}

export class RendererService {
  public readonly rendering:   RenderingService;
  public readonly gpu:         GpuService;
  public readonly compute:     ComputeService;
  public readonly hardware:    HardwareDetectionService;
  public readonly platform:    PlatformService;
  public readonly animation:   AnimationService;
  public readonly a11y:        AccessibilityService;
  public readonly monitor:     ResourceMonitorService;
  public readonly cache:       RenderCacheService;
  public readonly diagnostics: DiagnosticsService;

  constructor(opts: RendererServiceOptions) {
    const renderConfig: RenderConfig = {
      preferredBackend: 'vulkan',
      targetFps: 120,
      hiDpi: true,
      vsync: true,
      tripleBuffering: true,
      msaaSamples: 4,
      ...opts.renderConfig,
    };

    this.rendering   = new RenderingService(renderConfig);
    this.gpu         = new GpuService();
    this.compute     = new ComputeService(opts.computeBackend);
    this.hardware    = new HardwareDetectionService();
    this.platform    = new PlatformService();
    this.animation   = new AnimationService();
    this.a11y        = new AccessibilityService();
    this.monitor     = new ResourceMonitorService();
    this.cache       = new RenderCacheService(opts.cacheBudgetBytes ?? 512 * 1024 * 1024);
    this.diagnostics = new DiagnosticsService(opts.diagnosticsDir);
  }

  /** Initialize all subsystems in correct dependency order */
  initialize(): void {
    this.hardware.detect();
    this.gpu.initialize();
    this.rendering.initialize();
  }

  /** Clean shutdown of all subsystems */
  shutdown(): void {
    this.rendering.shutdown();
    this.gpu.initialize(); // reset
  }
}
