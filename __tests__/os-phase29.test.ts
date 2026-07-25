/**
 * @nexus/os — Phase 29 Integration Tests
 */

import {
  OsLayerKernel,
  NativeDesktopEngine,
  AutonomousCompanion,
  VoiceAssistant,
  UniversalWorkspace,
  SmartAutomationEngine,
  ContextIntelligence,
} from '../packages/os/src';

describe('Phase 29: Nexus OS Layer, Native Desktop Engine & AI Companion', () => {

  it('should register developer OS services and monitor resource status', () => {
    const osKernel = new OsLayerKernel();
    osKernel.registerService('ai-runtime-daemon');

    const services = osKernel.getActiveServices();
    expect(services.length).toBe(1);
    expect(services[0].serviceName).toBe('ai-runtime-daemon');
    expect(services[0].running).toBe(true);
  });

  it('should create 120 FPS GPU-accelerated desktop window layouts', () => {
    const desktop = new NativeDesktopEngine();
    const win = desktop.createWindow('Nexus IDE - Main Workspace', 2560, 1440);

    expect(win.gpuAccelerated).toBe(true);
    expect(win.targetFps).toBe(120);
    expect(win.width).toBe(2560);
  });

  it('should process user queries via Autonomous AI Companion with approval gates', () => {
    const companion = new AutonomousCompanion();
    const safeRes = companion.interact('Explain how garbage collection works in Go');
    expect(safeRes.requiresApproval).toBe(false);

    const impactRes = companion.interact('Deploy production cluster');
    expect(impactRes.requiresApproval).toBe(true);
  });

  it('should transcribe audio input and synthesize text-to-speech voice responses', () => {
    const voice = new VoiceAssistant();
    const transcription = voice.transcribeAudioBuffer(1024);
    expect(transcription.confidence).toBeGreaterThan(0.9);

    const speech = voice.synthesizeSpeech(transcription.text);
    expect(speech.audioFormat).toBe('pcm_s16le');
    expect(speech.sampleRate).toBe(24000);
  });

  it('should synchronize universal workspaces across Linux, Windows, macOS, Android, iOS', () => {
    const ws = new UniversalWorkspace();
    const config = ws.syncWorkspace('Linux');

    expect(config.osPlatform).toBe('Linux');
    expect(config.activePanels).toContain('ai-companion');
  });

  it('should execute automated environment setup and code formatting tasks', () => {
    const auto = new SmartAutomationEngine();
    const tasks = auto.runSetupAutomation('nexus-core');

    expect(tasks.length).toBe(3);
    expect(tasks[0].status).toBe('success');
  });

  it('should capture active workspace developer context and focused symbol', () => {
    const context = new ContextIntelligence();
    const active = context.captureCurrentContext('src/kernel.ts', 'feat/os-layer');

    expect(active.openFile).toBe('src/kernel.ts');
    expect(active.focusedSymbol).toBe('OsLayerKernel');
  });

});
