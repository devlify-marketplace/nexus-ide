/**
 * @nexus/core — Lifecycle Manager Tests
 */

import { LifecycleManager } from '../packages/core/src/lifecycle-manager';
import type { ILifecycleParticipant } from '../packages/core/src/lifecycle-manager';

beforeAll(() => {
  jest.spyOn(console, 'log').mockImplementation(() => undefined);
  jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  jest.spyOn(console, 'error').mockImplementation(() => undefined);
});
afterAll(() => jest.restoreAllMocks());

const makeParticipant = (
  name: string,
  priority: number,
  log: string[]
): ILifecycleParticipant => ({
  name,
  priority,
  initialize: async () => { log.push(`init:${name}`); },
  dispose:    async () => { log.push(`dispose:${name}`); },
});

describe('LifecycleManager', () => {
  it('starts in uninitialized state', () => {
    const lm = new LifecycleManager();
    expect(lm.state).toBe('uninitialized');
  });

  it('transitions to ready after startup()', async () => {
    const lm = new LifecycleManager();
    await lm.startup();
    expect(lm.state).toBe('ready');
  });

  it('initializes participants in ascending priority order', async () => {
    const lm = new LifecycleManager();
    const log: string[] = [];
    lm.register(makeParticipant('C', 300, log));
    lm.register(makeParticipant('A', 100, log));
    lm.register(makeParticipant('B', 200, log));
    await lm.startup();
    expect(log).toEqual(['init:A', 'init:B', 'init:C']);
  });

  it('disposes participants in descending priority order (reverse of init)', async () => {
    const lm = new LifecycleManager();
    const log: string[] = [];
    lm.register(makeParticipant('A', 100, log));
    lm.register(makeParticipant('B', 200, log));
    lm.register(makeParticipant('C', 300, log));
    await lm.startup();
    log.length = 0; // clear init logs
    await lm.shutdown();
    expect(log).toEqual(['dispose:C', 'dispose:B', 'dispose:A']);
  });

  it('transitions to stopped after shutdown()', async () => {
    const lm = new LifecycleManager();
    await lm.startup();
    await lm.shutdown();
    expect(lm.state).toBe('stopped');
  });

  it('emits phase:changed events', async () => {
    const lm = new LifecycleManager();
    const phases: string[] = [];
    lm.on('phase:changed', ({ to }) => phases.push(to));
    await lm.startup();
    await lm.shutdown();
    expect(phases).toContain('initializing');
    expect(phases).toContain('ready');
    expect(phases).toContain('stopping');
    expect(phases).toContain('stopped');
  });

  it('emits startup:complete event', async () => {
    const lm = new LifecycleManager();
    let fired = false;
    lm.on('startup:complete', () => { fired = true; });
    await lm.startup();
    expect(fired).toBe(true);
  });

  it('emits participant:initialized for each participant', async () => {
    const lm = new LifecycleManager();
    const names: string[] = [];
    lm.on('participant:initialized', (name) => names.push(name));
    lm.register(makeParticipant('Alpha', 1, []));
    lm.register(makeParticipant('Beta',  2, []));
    await lm.startup();
    expect(names).toEqual(['Alpha', 'Beta']);
  });

  it('transitions to error state when a participant fails to initialize', async () => {
    const lm = new LifecycleManager();
    lm.register({
      name: 'Broken',
      priority: 1,
      initialize: async () => { throw new Error('init failed'); },
      dispose: async () => undefined,
    });
    await expect(lm.startup()).rejects.toThrow('init failed');
    expect(lm.state).toBe('error');
  });

  it('emits error event on initialization failure', async () => {
    const lm = new LifecycleManager();
    let errorEvent: { participant: string; error: Error } | null = null;
    lm.on('error', (e) => { errorEvent = e; });
    lm.register({
      name: 'Crasher', priority: 1,
      initialize: async () => { throw new Error('boom'); },
      dispose: async () => undefined,
    });
    await expect(lm.startup()).rejects.toThrow();
    expect(errorEvent).not.toBeNull();
    expect(errorEvent!.participant).toBe('Crasher');
  });

  it('cannot start twice', async () => {
    const lm = new LifecycleManager();
    await lm.startup();
    await expect(lm.startup()).rejects.toThrow(/Cannot start/);
  });

  it('double shutdown is a no-op', async () => {
    const lm = new LifecycleManager();
    await lm.startup();
    await lm.shutdown();
    await expect(lm.shutdown()).resolves.toBeUndefined();
    expect(lm.state).toBe('stopped');
  });

  it('registered disposable removes participant', async () => {
    const lm = new LifecycleManager();
    const log: string[] = [];
    const d = lm.register(makeParticipant('Temp', 1, log));
    d.dispose(); // remove before startup
    await lm.startup();
    expect(log).toEqual([]); // participant was removed
  });

  it('continues shutdown even if a participant throws', async () => {
    const lm = new LifecycleManager();
    const log: string[] = [];
    lm.register({
      name: 'Bad', priority: 1,
      initialize: async () => undefined,
      dispose:    async () => { throw new Error('dispose error'); },
    });
    lm.register(makeParticipant('Good', 2, log));
    await lm.startup();
    log.length = 0;
    await lm.shutdown(); // should NOT throw despite Bad throwing
    expect(lm.state).toBe('stopped');
    expect(log).toContain('dispose:Good');
  });
});
