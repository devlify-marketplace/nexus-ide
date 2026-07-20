/**
 * @nexus/debugger — Debugger Service Tests
 */

import { DebuggerService } from '../packages/debugger/src/debugger-service';

beforeAll(() => {
  jest.spyOn(console, 'log').mockImplementation(() => undefined);
  jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  jest.spyOn(console, 'error').mockImplementation(() => undefined);
});
afterAll(() => jest.restoreAllMocks());

describe('DebuggerService', () => {
  let dbg: DebuggerService;

  beforeEach(() => { dbg = new DebuggerService(); });
  afterEach(() => { dbg.dispose(); });

  it('starts with no sessions or breakpoints', () => {
    expect(dbg.getActiveSession()).toBeUndefined();
    expect(dbg.getBreakpoints()).toHaveLength(0);
  });

  it('startSession() creates a session in running state', () => {
    const s = dbg.startSession('Node Debug', 'node');
    expect(s.id).toBeDefined();
    expect(s.name).toBe('Node Debug');
    expect(s.type).toBe('node');
    expect(s.status).toBe('running');
  });

  it('startSession() makes it the active session', () => {
    const s = dbg.startSession('Test', 'python');
    expect(dbg.getActiveSession()?.id).toBe(s.id);
  });

  it('startSession() emits session:started', () => {
    let fired = false;
    dbg.on('session:started', () => { fired = true; });
    dbg.startSession('Test', 'node');
    expect(fired).toBe(true);
  });

  it('stopSession() removes the session', () => {
    const s = dbg.startSession('Stop Test', 'node');
    dbg.stopSession(s.id);
    expect(dbg.getActiveSession()).toBeUndefined();
  });

  it('stopSession() emits session:stopped', () => {
    let stopped = false;
    dbg.on('session:stopped', () => { stopped = true; });
    const s = dbg.startSession('Stop', 'node');
    dbg.stopSession(s.id);
    expect(stopped).toBe(true);
  });

  it('stopSession() is a no-op for unknown id', () => {
    expect(() => dbg.stopSession('nonexistent')).not.toThrow();
  });

  it('addBreakpoint() creates a breakpoint with enabled=true', () => {
    const bp = dbg.addBreakpoint('file:///src/app.ts', 42);
    expect(bp.id).toBeDefined();
    expect(bp.uri).toBe('file:///src/app.ts');
    expect(bp.line).toBe(42);
    expect(bp.enabled).toBe(true);
  });

  it('addBreakpoint() supports condition', () => {
    const bp = dbg.addBreakpoint('file:///src/main.ts', 10, 'x > 5');
    expect(bp.condition).toBe('x > 5');
  });

  it('addBreakpoint() emits breakpoint:added', () => {
    let firedBp = null as unknown;
    dbg.on('breakpoint:added', (bp) => { firedBp = bp; });
    dbg.addBreakpoint('file:///a.ts', 1);
    expect(firedBp).not.toBeNull();
  });

  it('removeBreakpoint() removes by id', () => {
    const bp = dbg.addBreakpoint('file:///b.ts', 5);
    dbg.removeBreakpoint(bp.id);
    expect(dbg.getBreakpoints()).toHaveLength(0);
  });

  it('removeBreakpoint() emits breakpoint:removed', () => {
    let removedId = '';
    dbg.on('breakpoint:removed', (id) => { removedId = id; });
    const bp = dbg.addBreakpoint('file:///c.ts', 3);
    dbg.removeBreakpoint(bp.id);
    expect(removedId).toBe(bp.id);
  });

  it('removeBreakpoint() is a no-op for unknown id', () => {
    expect(() => dbg.removeBreakpoint('ghost')).not.toThrow();
  });

  it('getBreakpoints() filters by URI', () => {
    dbg.addBreakpoint('file:///x.ts', 1);
    dbg.addBreakpoint('file:///x.ts', 2);
    dbg.addBreakpoint('file:///y.ts', 3);
    expect(dbg.getBreakpoints('file:///x.ts')).toHaveLength(2);
    expect(dbg.getBreakpoints('file:///y.ts')).toHaveLength(1);
  });

  it('getBreakpoints() with no URI returns all', () => {
    dbg.addBreakpoint('file:///a.ts', 1);
    dbg.addBreakpoint('file:///b.ts', 2);
    expect(dbg.getBreakpoints()).toHaveLength(2);
  });
});
