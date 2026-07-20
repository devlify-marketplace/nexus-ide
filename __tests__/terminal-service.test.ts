/**
 * @nexus/terminal — Terminal Service Tests
 */

import { TerminalService } from '../packages/terminal/src/terminal-service';

beforeAll(() => {
  jest.spyOn(console, 'log').mockImplementation(() => undefined);
  jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  jest.spyOn(console, 'error').mockImplementation(() => undefined);
});
afterAll(() => jest.restoreAllMocks());

describe('TerminalService', () => {
  let terminal: TerminalService;

  beforeEach(() => { terminal = new TerminalService(); });
  afterEach(() => { terminal.dispose(); });

  it('starts with no sessions', () => {
    expect(terminal.getSessions()).toHaveLength(0);
    expect(terminal.getActiveSession()).toBeUndefined();
  });

  it('create() adds a session and returns it', () => {
    const s = terminal.create({ title: 'bash' });
    expect(s.id).toBeDefined();
    expect(s.title).toBe('bash');
    expect(s.status).toBe('active');
    expect(terminal.getSessions()).toHaveLength(1);
  });

  it('create() auto-generates a title if not provided', () => {
    const s = terminal.create();
    expect(s.title).toMatch(/Terminal/);
  });

  it('create() makes the new session active', () => {
    const s = terminal.create();
    expect(terminal.getActiveSession()?.id).toBe(s.id);
  });

  it('create() emits session:created', () => {
    let fired = false;
    terminal.on('session:created', () => { fired = true; });
    terminal.create();
    expect(fired).toBe(true);
  });

  it('destroy() removes the session', () => {
    const s = terminal.create();
    terminal.destroy(s.id);
    expect(terminal.getSessions()).toHaveLength(0);
  });

  it('destroy() emits session:destroyed', () => {
    let destroyedId = '';
    terminal.on('session:destroyed', (id) => { destroyedId = id; });
    const s = terminal.create();
    terminal.destroy(s.id);
    expect(destroyedId).toBe(s.id);
  });

  it('destroy() activates another session when active is destroyed', () => {
    const a = terminal.create();
    const b = terminal.create(); // b becomes active
    terminal.destroy(b.id);
    expect(terminal.getActiveSession()?.id).toBe(a.id);
  });

  it('destroying the last session leaves no active session', () => {
    const s = terminal.create();
    terminal.destroy(s.id);
    expect(terminal.getActiveSession()).toBeUndefined();
  });

  it('destroy() is a no-op for unknown id', () => {
    expect(() => terminal.destroy('nonexistent')).not.toThrow();
  });

  it('setActive() switches the active session', () => {
    const a = terminal.create();
    const b = terminal.create();
    terminal.setActive(a.id);
    expect(terminal.getActiveSession()?.id).toBe(a.id);
  });

  it('setActive() emits active:changed', () => {
    let activeId: string | null = null;
    terminal.on('active:changed', (id: string | null) => { activeId = id; });
    const a = terminal.create();
    const b = terminal.create();
    terminal.setActive(a.id);
    expect(activeId).toBe(a.id);
  });

  it('setActive() is a no-op for unknown id', () => {
    terminal.create();
    expect(() => terminal.setActive('ghost')).not.toThrow();
  });

  it('sendInput() does not throw (stub)', () => {
    const s = terminal.create();
    expect(() => terminal.sendInput(s.id, 'ls -la\n')).not.toThrow();
  });

  it('resize() does not throw (stub)', () => {
    const s = terminal.create();
    expect(() => terminal.resize(s.id, { cols: 80, rows: 24 })).not.toThrow();
  });

  it('multiple sessions can be created', () => {
    terminal.create({ title: 'sh 1' });
    terminal.create({ title: 'sh 2' });
    terminal.create({ title: 'sh 3' });
    expect(terminal.getSessions()).toHaveLength(3);
  });
});
