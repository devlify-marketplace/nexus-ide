/**
 * @nexus/gamedev, @nexus/xr, @nexus/digital-twin — Phase 21 Integration Tests
 */

import {
  GameProjectService,
  SceneEditor,
  ShaderStudio,
  PhysicsService,
  AiGameService,
} from '../packages/gamedev/src';

import {
  SpatialTracker,
  XrService,
} from '../packages/xr/src';

import {
  TwinSimulator,
  TwinSyncService,
} from '../packages/digital-twin/src';

describe('Phase 21: Game Development Studio, XR Platform & Digital Twin Platform', () => {

  describe('Game Development Studio Engine', () => {
    it('should create projects for Unreal Engine 5, Unity, Godot, O3DE, and C++20', () => {
      const gameSvc = new GameProjectService();
      const ue5 = gameSvc.createProject('UnrealRPG', 'UnrealEngine5');
      expect(ue5.id).toBeDefined();
      expect(ue5.primaryLanguage).toBe('C++');

      const godot = gameSvc.createProject('GodotPlatformer', 'Godot');
      expect(godot.engine).toBe('Godot');
    });

    it('should manage 3D scene hierarchies, transform vectors, and object lists', () => {
      const editor = new SceneEditor();
      const obj = editor.createObject('MainCamera', { x: 0, y: 5, z: -10 });
      expect(obj.id).toBeDefined();
      expect(obj.position.y).toBe(5);
      expect(editor.listObjects().length).toBe(1);
    });

    it('should compile GLSL/HLSL/WGSL shaders and report bytecode metrics', () => {
      const shaderStudio = new ShaderStudio();
      const res = shaderStudio.compileShader('void main() { gl_FragColor = vec4(1.0); }', 'GLSL');
      expect(res.compiled).toBe(true);
      expect(res.bytecodeSizeBytes).toBeGreaterThan(0);
    });

    it('should configure physics rigid bodies and advance simulation steps', () => {
      const physics = new PhysicsService();
      const body = physics.addRigidBody(75, false);
      expect(body.gravityEnabled).toBe(true);
      expect(physics.stepSimulation(0.016)).toBe(1);
    });

    it('should synthesize NPC Behavior Trees and optimize shader code using AI Game Assistant', () => {
      const aiGame = new AiGameService();
      const bt = aiGame.generateNpcBehaviorTree('Guard');
      expect(bt.name).toContain('Guard');
      expect(bt.type).toBe('Selector');

      const opt = aiGame.optimizeShaderCode('float a = 1.0; \n float b = 2.0;');
      expect(opt).toContain('// AI Optimized');
    });
  });

  describe('XR Platform Engine', () => {
    it('should track OpenXR head pose vectors and 6DoF hand pinching', () => {
      const tracker = new SpatialTracker();
      const pose = tracker.getHeadPose();
      expect(pose.position.y).toBe(1.6);

      const hand = tracker.getHandTracking();
      expect(hand.rightHandPinch).toBe(true);
    });

    it('should orchestrate XR sessions across VR, AR, and MR modes', () => {
      const xrSvc = new XrService();
      const session = xrSvc.startSession('MR', 'Apple Vision Pro');
      expect(session.id).toBeDefined();
      expect(session.active).toBe(true);
      expect(session.targetDevice).toBe('Apple Vision Pro');
    });
  });

  describe('Digital Twin Platform Engine', () => {
    it('should model industrial equipment digital twins (RoboticArm, CNC)', () => {
      const twinSim = new TwinSimulator();
      const arm = twinSim.registerTwin('KUKA-KR-1000', 'RoboticArm');
      expect(arm.id).toBeDefined();
      expect(arm.operatingStatus).toBe('NORMAL');
      expect(twinSim.getTwin(arm.id)?.name).toBe('KUKA-KR-1000');
    });

    it('should ingest and synchronize real-time telemetry sensor frames', () => {
      const syncSvc = new TwinSyncService();
      const frame = syncSvc.syncFrame('dt-101', { vibrationHz: 120.4, temperatureC: 68.2 });
      expect(frame.twinId).toBe('dt-101');
      expect(frame.temperatureC).toBe(68.2);
    });
  });

});
