/**
 * @nexus/terminal — Phase 6 Terminal & Process Management Test Suite
 */

import { EventEmitter } from 'events';

// ─── Mocks ─────────────────────────────────────────────────────────────────

const mockPtyProcess = new EventEmitter() as any;
mockPtyProcess.write = jest.fn();
mockPtyProcess.resize = jest.fn();
mockPtyProcess.kill = jest.fn();
mockPtyProcess.onData = jest.fn((cb) => mockPtyProcess.on('data', cb));
mockPtyProcess.onExit = jest.fn((cb) => mockPtyProcess.on('exit', cb));

jest.mock('node-pty', () => ({
  spawn: jest.fn(() => mockPtyProcess)
}));

const mockChildProcess = new EventEmitter() as any;
mockChildProcess.pid = 12345;
mockChildProcess.kill = jest.fn();
mockChildProcess.stdout = new EventEmitter();
mockChildProcess.stderr = new EventEmitter();

jest.mock('child_process', () => ({
  spawn: jest.fn(() => mockChildProcess)
}));

import { TerminalEngine } from '../packages/terminal/src';

// ─── Tests ─────────────────────────────────────────────────────────────────

describe('Phase 6 — Terminal & Process Management', () => {
  let engine: TerminalEngine;

  beforeEach(() => {
    engine = new TerminalEngine();
    jest.clearAllMocks();
  });

  afterEach(() => {
    engine.dispose();
  });

  describe('EnvironmentService', () => {
    it('initializes with system environment', () => {
      const env = engine.environment.getEnvironment();
      expect(env).toBeDefined();
      expect(env['PATH'] || env['Path']).toBeDefined();
    });

    it('merges project environment variables', () => {
      engine.environment.setProjectEnv({ 'MY_VAR': '123' });
      const env = engine.environment.getEnvironment();
      expect(env['MY_VAR']).toBe('123');
    });

    it('expands variables in strings', () => {
      engine.environment.setProjectEnv({ 'USER_NAME': 'Nexus' });
      const expanded = engine.environment.expand('Hello $USER_NAME and ${USER_NAME}');
      expect(expanded).toBe('Hello Nexus and Nexus');
    });

    it('masks sensitive environment variables', () => {
      engine.environment.setProjectEnv({ 'API_KEY': 'super-secret', 'NORMAL_VAR': 'public' });
      const masked = engine.environment.getMaskedEnvironment();
      expect(masked['API_KEY']).toBe('********');
      expect(masked['NORMAL_VAR']).toBe('public');
    });
  });

  describe('ShellService', () => {
    it('detects available shells', () => {
      const profiles = engine.shell.getProfiles();
      expect(profiles.length).toBeGreaterThan(0);
    });

    it('provides a default profile', () => {
      const defaultProfile = engine.shell.getDefaultProfile();
      expect(defaultProfile).toBeDefined();
      expect(defaultProfile.id).toBeDefined();
    });

    it('allows changing the default profile', () => {
      const profiles = engine.shell.getProfiles();
      if (profiles.length > 1) {
        const newDefault = profiles[1]!.id;
        engine.shell.setDefaultProfile(newDefault);
        expect(engine.shell.getDefaultProfile().id).toBe(newDefault);
      }
    });
  });

  describe('TerminalService & TerminalSession', () => {
    it('creates a new terminal session', () => {
      const session = engine.terminal.createSession({ name: 'Test Term' });
      expect(session).toBeDefined();
      expect(session.id).toBeDefined();
      expect(session.name).toBe('Test Term');
      expect(engine.terminal.getSession(session.id)).toBe(session);
      expect(engine.terminal.getAllSessions().length).toBe(1);
    });

    it('writes data to session', () => {
      const session = engine.terminal.createSession();
      engine.terminal.write(session.id, 'echo hello\r');
      expect(mockPtyProcess.write).toHaveBeenCalledWith('echo hello\r');
    });

    it('resizes session', () => {
      const session = engine.terminal.createSession();
      engine.terminal.resize(session.id, { cols: 100, rows: 40 });
      expect(mockPtyProcess.resize).toHaveBeenCalledWith(100, 40);
    });

    it('emits session data', (done) => {
      const session = engine.terminal.createSession();
      engine.terminal.on('session:data', (id, data) => {
        expect(id).toBe(session.id);
        expect(data).toBe('output');
        done();
      });
      mockPtyProcess.emit('data', 'output');
    });

    it('destroys session gracefully', () => {
      const session = engine.terminal.createSession();
      engine.terminal.destroySession(session.id);
      expect(engine.terminal.getSession(session.id)).toBeUndefined();
      expect(mockPtyProcess.kill).toHaveBeenCalled();
    });
  });

  describe('ProcessService', () => {
    it('spawns a background process', () => {
      const id = engine.process.start('node', { args: ['-v'] });
      const processMeta = engine.process.getProcess(id);
      expect(processMeta).toBeDefined();
      expect(processMeta!.command).toBe('node');
      expect(processMeta!.pid).toBe(12345);
      expect(engine.process.getAllProcesses().length).toBe(1);
    });

    it('emits stdout/stderr', (done) => {
      const id = engine.process.start('node');
      let stdoutCount = 0;
      engine.process.on('process:stdout', (pid, data) => {
        expect(pid).toBe(id);
        expect(data).toBe('out');
        stdoutCount++;
        if (stdoutCount === 2) done();
      });
      engine.process.on('process:stderr', (pid, data) => {
        expect(pid).toBe(id);
        expect(data).toBe('err');
        stdoutCount++;
        if (stdoutCount === 2) done();
      });
      mockChildProcess.stdout.emit('data', Buffer.from('out'));
      mockChildProcess.stderr.emit('data', Buffer.from('err'));
    });

    it('kills process and updates status on exit', () => {
      const id = engine.process.start('node');
      engine.process.kill(id);
      expect(mockChildProcess.kill).toHaveBeenCalledWith('SIGTERM');
      
      mockChildProcess.emit('exit', 0, null);
      const meta = engine.process.getProcess(id);
      expect(meta).toBeUndefined(); // deleted on exit
    });
  });

  describe('TaskService', () => {
    it('registers tasks', () => {
      engine.task.registerTasks([{ id: 't1', name: 'Build', command: 'npm run build' }]);
      const tasks = engine.task.getTasks();
      expect(tasks.length).toBe(1);
      expect(tasks[0]!.id).toBe('t1');
    });

    it('runs background task via ProcessService', () => {
      engine.task.registerTasks([{ id: 't1', name: 'Watch', command: 'npm run watch', isBackground: true }]);
      const execId = engine.task.runTask('t1');
      expect(execId).toBeDefined();
      const meta = engine.process.getProcess(execId);
      expect(meta).toBeDefined();
      expect(meta!.command).toBe('npm run watch');
    });

    it('runs interactive task via TerminalService', () => {
      jest.useFakeTimers();
      engine.task.registerTasks([{ id: 't1', name: 'Test', command: 'npm test', isBackground: false }]);
      const execId = engine.task.runTask('t1');
      expect(execId).toBeDefined();
      const session = engine.terminal.getSession(execId);
      expect(session).toBeDefined();
      expect(session!.name).toBe('Task: Test');
      
      jest.advanceTimersByTime(150);
      expect(mockPtyProcess.write).toHaveBeenCalledWith('npm test\r');
      jest.useRealTimers();
    });
  });
});
