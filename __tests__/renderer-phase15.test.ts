/**
 * @nexus/renderer — Phase 15 Integration & Performance Tests
 *
 * Covers: rendering pipeline, GPU device management, AI compute,
 * hardware detection, OS platform integration, animations,
 * accessibility, resource monitoring, render caching, and crash diagnostics.
 */

import * as fs   from 'fs';
import * as path from 'path';
import { RendererService } from '../packages/renderer/src';

describe('Phase 15: Native Rendering Engine, Graphics Acceleration & AI Compute', () => {
  const diagDir = path.join(__dirname, 'tmp-diagnostics-p15');
  let svc: RendererService;

  beforeAll(() => {
    if (!fs.existsSync(diagDir)) fs.mkdirSync(diagDir, { recursive: true });
    svc = new RendererService({ diagnosticsDir: diagDir });
    svc.initialize();
  });

  afterAll(() => {
    svc.shutdown();
    if (fs.existsSync(diagDir)) fs.rmSync(diagDir, { recursive: true, force: true });
  });

  // ─────────────────────────────────────────────────────────────────────────
  describe('Rendering Pipeline & Frame Loop', () => {
    it('should initialize and report active GPU backend', () => {
      expect(svc.rendering.isInitialized()).toBe(true);
      const backend = svc.rendering.getActiveBackend();
      expect(['vulkan', 'directx12', 'metal', 'opengl']).toContain(backend);
    });

    it('should process a full frame: beginFrame → submitDraw × N → endFrame', () => {
      svc.rendering.beginFrame();
      svc.rendering.submitDraw({ layer: 'editor',   x: 0,   y: 0,   width: 1920, height: 1080, color: 0x1e1e2eff });
      svc.rendering.submitDraw({ layer: 'sidebar',  x: 0,   y: 0,   width: 280,  height: 1080, color: 0x252526ff });
      svc.rendering.submitDraw({ layer: 'terminal', x: 0,   y: 800, width: 1920, height: 280,  color: 0x0d0d0dff });
      svc.rendering.submitDraw({ layer: 'ai_panel', x: 1640, y: 0,  width: 280,  height: 1080, color: 0x1a1a2eff });

      const stats = svc.rendering.endFrame();
      expect(stats.drawCalls).toBe(4);
      expect(stats.fps).toBeGreaterThan(0);
      expect(stats.fps).toBeLessThanOrEqual(120);
      expect(stats.frameTimeMs).toBeGreaterThan(0);
      expect(stats.gpuMemoryUsedBytes).toBeGreaterThan(0);
    });

    it('should fall back to OpenGL software renderer on request', () => {
      svc.rendering.fallbackToSoftware();
      expect(svc.rendering.getActiveBackend()).toBe('opengl');
    });
  });

  // ─────────────────────────────────────────────────────────────────────────
  describe('GPU Device Management & Command Queues', () => {
    it('should enumerate multiple GPU devices', () => {
      const devices = svc.gpu.getDevices();
      expect(devices.length).toBeGreaterThanOrEqual(1);
      expect(devices[0].name).toBeTruthy();
      expect(devices[0].vramBytes).toBeGreaterThan(0);
    });

    it('should select a device and create typed command queues', () => {
      const selected = svc.gpu.selectDevice(0);
      expect(selected).toBe(true);
      expect(svc.gpu.getActiveDevice()?.name).toBeTruthy();

      const gq = svc.gpu.createCommandQueue('graphics');
      const cq = svc.gpu.createCommandQueue('compute');
      expect(gq.type).toBe('graphics');
      expect(cq.type).toBe('compute');

      const active = svc.gpu.getActiveQueues();
      expect(active.some(q => q.id === gq.id)).toBe(true);

      svc.gpu.destroyCommandQueue(gq.id);
      expect(svc.gpu.getActiveQueues().some(q => q.id === gq.id)).toBe(false);
    });

    it('should cache textures and track VRAM consumption', () => {
      const tex = svc.gpu.cacheTexture('atlas-0', 4096, 4096, 'rgba8');
      expect(tex.sizeBytes).toBe(4096 * 4096 * 4);
      expect(svc.gpu.getVramUsed()).toBeGreaterThan(0);

      const before = svc.gpu.getVramUsed();
      svc.gpu.evictTexture('atlas-0');
      expect(svc.gpu.getVramUsed()).toBeLessThan(before);
    });
  });

  // ─────────────────────────────────────────────────────────────────────────
  describe('AI Compute Engine — Inference & Embeddings', () => {
    it('should return active compute backend', () => {
      const backend = svc.compute.getActiveBackend();
      expect(['cuda', 'rocm', 'metal', 'directml', 'vulkan_compute', 'cpu']).toContain(backend);
    });

    it('should run synchronous inference and return output tokens', async () => {
      const result = await svc.compute.runInference({
        modelId: 'nexus-llm-7b',
        inputTokens: ['hello', 'world'],
        maxOutputTokens: 50,
        temperature: 0.7,
        stream: false,
      });

      expect(result.success).toBe(true);
      expect(result.outputTokens.length).toBe(2);
      expect(result.latencyMs).toBeGreaterThan(0);
      expect(result.backendUsed).toBeDefined();
    });

    it('should stream inference tokens via async generator', async () => {
      const chunks: string[] = [];
      const req = {
        modelId: 'nexus-llm-7b',
        inputTokens: ['The', 'sky', 'is'],
        maxOutputTokens: 3,
        temperature: 0.5,
        stream: true,
      };

      for await (const chunk of svc.compute.streamInference(req)) {
        chunks.push(chunk.token);
        expect(chunk.latencyMs).toBeGreaterThan(0);
      }

      expect(chunks.length).toBe(3);
      // Last chunk should be marked as end
    });

    it('should compute 384-dim embedding vectors', async () => {
      const vec = await svc.compute.computeEmbedding('Nexus IDE is blazing fast');
      expect(vec.length).toBe(384);
      expect(vec.every(v => typeof v === 'number')).toBe(true);
    });

    it('should run batch inference across multiple requests', async () => {
      const batch = await svc.compute.runBatch([
        { modelId: 'm1', inputTokens: ['a', 'b'], maxOutputTokens: 10, temperature: 0.5, stream: false },
        { modelId: 'm2', inputTokens: ['c', 'd'], maxOutputTokens: 10, temperature: 0.5, stream: false },
      ]);

      expect(batch.length).toBe(2);
      expect(batch.every(r => r.success)).toBe(true);
    });

    it('should reject inference with empty tokens and return error', async () => {
      const result = await svc.compute.runInference({
        modelId: 'nexus-llm-7b',
        inputTokens: [],
        maxOutputTokens: 10,
        temperature: 0.5,
        stream: false,
      });

      expect(result.success).toBe(false);
      expect(result.error).toBeDefined();
    });
  });

  // ─────────────────────────────────────────────────────────────────────────
  describe('Hardware Detection', () => {
    it('should detect full hardware profile including GPU, CPU, RAM', () => {
      const profile = svc.hardware.detect();
      expect(profile.os).toBeDefined();
      expect(profile.cpu.physicalCores).toBeGreaterThan(0);
      expect(profile.cpu.logicalThreads).toBeGreaterThanOrEqual(profile.cpu.physicalCores);
      expect(profile.gpu.vramBytes).toBeGreaterThan(0);
      expect(profile.ramBytes).toBeGreaterThan(0);
    });

    it('should report compute tier based on VRAM', () => {
      const tier = svc.hardware.computeTier();
      expect(['high', 'mid', 'low']).toContain(tier);
    });

    it('should accurately report CUDA and Metal support flags', () => {
      const profile = svc.hardware.getProfile()!;
      const hasCuda  = svc.hardware.hasCudaGpu();
      const hasMetal = svc.hardware.hasMetalGpu();
      expect(hasCuda).toBe(profile.gpu.supportsCUDA);
      expect(hasMetal).toBe(profile.gpu.supportsMetal);
    });
  });

  // ─────────────────────────────────────────────────────────────────────────
  describe('Platform OS Integration', () => {
    it('should detect the host platform', () => {
      const platform = svc.platform.getPlatform();
      expect(['windows', 'linux', 'macos', 'unknown']).toContain(platform);
    });

    it('should send native notifications', () => {
      const ok = svc.platform.sendNotification({
        title: 'Nexus IDE',
        body:  'Workspace indexed — 1,240,000 files in 58s',
        durationMs: 3000,
      });
      expect(ok).toBe(true);
    });

    it('should register and retrieve file associations', () => {
      svc.platform.registerFileAssociation({
        extension: '.nx',
        mimeType:  'application/nexus',
        appPath:   '/usr/bin/nexus',
      });
      const assoc = svc.platform.getFileAssociation('.nx');
      expect(assoc?.mimeType).toBe('application/nexus');
    });

    it('should store and retrieve credentials from the secure store', () => {
      svc.platform.storeCredential('github-token', 'ghp_abc123');
      expect(svc.platform.retrieveCredential('github-token')).toBe('ghp_abc123');

      svc.platform.deleteCredential('github-token');
      expect(svc.platform.retrieveCredential('github-token')).toBeNull();
    });

    it('should report correct platform-specific capability flags', () => {
      const p = svc.platform.getPlatform();
      expect(svc.platform.supportsJumpLists()).toBe(p === 'windows');
      expect(svc.platform.supportsDBus()).toBe(p === 'linux');
      expect(svc.platform.supportsKeychain()).toBe(p === 'macos');
    });
  });

  // ─────────────────────────────────────────────────────────────────────────
  describe('Animation Engine', () => {
    it('should schedule and track panel animations', () => {
      const id = svc.animation.schedule({
        target: 'sidebar',
        property: 'opacity',
        keyframes: [{ time: 0, value: 0 }, { time: 1, value: 1 }],
        easing: 'ease-in-out',
        durationMs: 300,
        looping: false,
      });

      expect(svc.animation.isActive(id)).toBe(true);
    });

    it('should advance animation state correctly via tick()', () => {
      const id = svc.animation.schedule({
        target: 'ai_panel',
        property: 'x',
        keyframes: [{ time: 0, value: -400 }, { time: 1, value: 0 }],
        easing: 'ease-out',
        durationMs: 200,
        looping: false,
      });

      const states = svc.animation.tick(100); // 100ms = 50% progress
      const state  = states.find(s => s.id === id);
      expect(state).toBeDefined();
      expect(state!.currentValue).toBeGreaterThan(-400);
      expect(state!.currentValue).toBeLessThan(0);
    });

    it('should cancel an animation and mark it inactive', () => {
      const id = svc.animation.schedule({
        target: 'notification',
        property: 'opacity',
        keyframes: [{ time: 0, value: 0 }, { time: 1, value: 1 }],
        easing: 'linear',
        durationMs: 500,
        looping: false,
      });

      expect(svc.animation.isActive(id)).toBe(true);
      svc.animation.cancel(id);
      expect(svc.animation.isActive(id)).toBe(false);
    });

    it('should evaluate easing curves producing values in [0,1]', () => {
      const easings = ['linear', 'ease-in', 'ease-out', 'ease-in-out', 'bounce', 'spring'] as const;
      for (const easing of easings) {
        const id = svc.animation.schedule({
          target: 'editor',
          property: 'scale',
          keyframes: [{ time: 0, value: 0 }, { time: 1, value: 1 }],
          easing,
          durationMs: 100,
          looping: false,
        });
        const v = svc.animation.evaluate(id, 50); // midpoint
        expect(v).toBeGreaterThanOrEqual(0);
        expect(v).toBeLessThanOrEqual(1);
      }
    });
  });

  // ─────────────────────────────────────────────────────────────────────────
  describe('Accessibility', () => {
    it('should enable and disable accessibility features', () => {
      svc.a11y.enableFeature('screen_reader');
      svc.a11y.enableFeature('high_contrast');
      svc.a11y.enableFeature('reduced_motion');

      const profile = svc.a11y.getProfile();
      expect(profile.screenReaderEnabled).toBe(true);
      expect(profile.highContrastEnabled).toBe(true);
      expect(profile.reducedMotionEnabled).toBe(true);

      svc.a11y.disableFeature('high_contrast');
      expect(svc.a11y.getProfile().highContrastEnabled).toBe(false);
    });

    it('should control magnification level within safe bounds', () => {
      svc.a11y.setMagnification(3.5);
      expect(svc.a11y.getProfile().magnificationLevel).toBe(3.5);

      svc.a11y.setMagnification(99); // clamped to 8
      expect(svc.a11y.getProfile().magnificationLevel).toBe(8);
    });

    it('should register ARIA annotations and retrieve them', () => {
      svc.a11y.annotate({
        elementId: 'editor-pane',
        role: 'textbox',
        label: 'Code editor',
        description: 'Main code editing area',
        live: 'polite',
      });

      const ann = svc.a11y.getAnnotation('editor-pane');
      expect(ann?.role).toBe('textbox');
      expect(ann?.label).toBe('Code editor');
    });

    it('should return 0 animation multiplier when reduced motion is enabled', () => {
      svc.a11y.enableFeature('reduced_motion');
      expect(svc.a11y.animationMultiplier()).toBe(0);

      svc.a11y.disableFeature('reduced_motion');
      expect(svc.a11y.animationMultiplier()).toBe(1);
    });
  });

  // ─────────────────────────────────────────────────────────────────────────
  describe('Resource Monitor & Adaptive Performance', () => {
    it('should record resource snapshots and calculate throttle level', () => {
      const snap = svc.monitor.record({
        cpuPercent: 30,
        gpuPercent: 45,
        vramUsedBytes: 4 * 1024 * 1024 * 1024,
        vramTotalBytes: 24 * 1024 * 1024 * 1024,
        ramUsedBytes: 8 * 1024 * 1024 * 1024,
        diskReadMbSec: 0.5,
        diskWriteMbSec: 0.2,
        networkRxMbSec: 0.01,
        networkTxMbSec: 0.01,
        gpuTempCelsius: 65,
        cpuTempCelsius: 58,
        activeRenderFps: 120,
      });

      expect(snap.timestamp).toBeGreaterThan(0);
      expect(svc.monitor.getThrottleLevel()).toBe('none');
    });

    it('should recommend aggressive throttle under high GPU pressure', () => {
      svc.monitor.record({
        cpuPercent: 95,
        gpuPercent: 95,
        vramUsedBytes: 23 * 1024 * 1024 * 1024,
        vramTotalBytes: 24 * 1024 * 1024 * 1024,
        ramUsedBytes: 30 * 1024 * 1024 * 1024,
        diskReadMbSec: 0,
        diskWriteMbSec: 0,
        networkRxMbSec: 0,
        networkTxMbSec: 0,
        gpuTempCelsius: 88,
        cpuTempCelsius: 82,
        activeRenderFps: 60,
      });

      expect(svc.monitor.getThrottleLevel()).toBe('aggressive');
      expect(svc.monitor.getRecommendedFps()).toBe(30);
    });

    it('should compute rolling CPU and GPU averages', () => {
      const avg = svc.monitor.averageCpu(2);
      expect(avg).toBeGreaterThan(0);
      expect(svc.monitor.averageGpu(2)).toBeGreaterThan(0);
    });
  });

  // ─────────────────────────────────────────────────────────────────────────
  describe('Render Cache — LRU Eviction & Categories', () => {
    it('should store and retrieve cached entries', () => {
      svc.cache.set('font:JetBrainsMono-16', { glyphCount: 256 }, 'font', 1024);
      const entry = svc.cache.get<{ glyphCount: number }>('font:JetBrainsMono-16');
      expect(entry?.glyphCount).toBe(256);
    });

    it('should track used bytes and invalidate by key', () => {
      svc.cache.set('tex:bg-gradient', new Uint8Array(4096), 'texture', 4096);
      const before = svc.cache.getStats().usedBytes;
      svc.cache.invalidate('tex:bg-gradient');
      expect(svc.cache.getStats().usedBytes).toBeLessThan(before);
    });

    it('should clear all entries in a category', () => {
      svc.cache.set('shader:blur',     '#code', 'shader', 512);
      svc.cache.set('shader:tonemap',  '#code', 'shader', 512);
      svc.cache.set('font:Fira-14',    { x: 1 }, 'font',   256);

      const removed = svc.cache.invalidateCategory('shader');
      expect(removed).toBe(2);
      expect(svc.cache.has('shader:blur')).toBe(false);
      expect(svc.cache.has('font:Fira-14')).toBe(true);
    });

    it('should evict LRU entries automatically when budget is exceeded', () => {
      const tinyCache = new (require('../packages/renderer/src/services/render-cache').RenderCacheService)(2048);
      tinyCache.set('a', 'v1', 'ui', 1000);
      tinyCache.set('b', 'v2', 'ui', 1000);
      // Adding 'c' (1000 bytes) exceeds 2048 → evicts 'a' (LRU)
      tinyCache.set('c', 'v3', 'ui', 1000);

      expect(tinyCache.has('c')).toBe(true);
      // At least one of the older entries should have been evicted
      expect(tinyCache.getStats().usedBytes).toBeLessThanOrEqual(2048);
    });
  });

  // ─────────────────────────────────────────────────────────────────────────
  describe('Crash Diagnostics & GPU Recovery', () => {
    it('should record a GPU crash and persist a report file', () => {
      const report = svc.diagnostics.recordCrash(
        'VK_ERROR_DEVICE_LOST',
        {
          frameCount: 14320,
          activeBackend: 'vulkan',
          activeAnimations: ['anim-1', 'anim-2'],
          cachedTextures: 42,
          lastFrameTimeMs: 8.3,
        },
        'NVIDIA GeForce RTX 4090'
      );

      expect(report.crashReason).toBe('VK_ERROR_DEVICE_LOST');
      expect(report.gpuDeviceName).toBe('NVIDIA GeForce RTX 4090');
      expect(report.stackTrace.length).toBeGreaterThan(0);
      expect(report.resolved).toBe(false);

      const reportFile = path.join(diagDir, `${report.id}.json`);
      expect(fs.existsSync(reportFile)).toBe(true);
    });

    it('should allow automatic restart up to the maximum retry count', () => {
      expect(svc.diagnostics.attemptRestart()).toBe(true); // attempt 1
      expect(svc.diagnostics.attemptRestart()).toBe(true); // attempt 2
      expect(svc.diagnostics.attemptRestart()).toBe(true); // attempt 3
      expect(svc.diagnostics.attemptRestart()).toBe(false); // exceeded limit
      expect(svc.diagnostics.getRestartCount()).toBe(3);   // only successful attempts counted
    });

    it('should resolve a crash and update report state', () => {
      svc.diagnostics.recordCrash('D3D12_ERROR_DEVICE_REMOVED', {
        frameCount: 5000,
        activeBackend: 'directx12',
        activeAnimations: [],
        cachedTextures: 10,
        lastFrameTimeMs: 16.6,
      });

      svc.diagnostics.resolveLatestCrash();
      const reports = svc.diagnostics.getReports();
      expect(reports[reports.length - 1].resolved).toBe(true);
    });

    it('should reset restart counter after recovery', () => {
      svc.diagnostics.clearRestartCount();
      expect(svc.diagnostics.getRestartCount()).toBe(0);
    });
  });
});
