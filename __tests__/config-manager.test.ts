/**
 * @nexus/config — Configuration Manager Tests
 */

import { ConfigurationManager } from '../packages/config/src/configuration-manager';
import { DEFAULT_CONFIG } from '../packages/config/src/schema';

beforeAll(() => {
  jest.spyOn(console, 'log').mockImplementation(() => undefined);
  jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  jest.spyOn(console, 'error').mockImplementation(() => undefined);
});
afterAll(() => jest.restoreAllMocks());

describe('ConfigurationManager', () => {
  let cfg: ConfigurationManager;

  beforeEach(() => { cfg = new ConfigurationManager(); });
  afterEach(() => { cfg.dispose(); });

  it('returns default config on construction', () => {
    const c = cfg.get();
    expect(c.editor.fontSize).toBe(DEFAULT_CONFIG.editor.fontSize);
    expect(c.ai.provider).toBe('none');
    expect(c.telemetry.enabled).toBe(false);
  });

  it('returns a frozen snapshot (mutations do not affect internal state)', () => {
    const snapshot = cfg.get() as { editor: { fontSize: number } };
    expect(() => { snapshot.editor.fontSize = 9999; }).toThrow();
  });

  it('load() deep-merges with defaults', () => {
    cfg.load({ editor: { fontSize: 18 } } as never);
    const c = cfg.get();
    expect(c.editor.fontSize).toBe(18);
    // All other defaults preserved
    expect(c.editor.tabSize).toBe(DEFAULT_CONFIG.editor.tabSize);
    expect(c.ai.provider).toBe('none');
  });

  it('getSection() returns the correct section', () => {
    const editor = cfg.getSection('editor');
    expect(editor.fontFamily).toBeDefined();
    expect(editor.fontSize).toBe(DEFAULT_CONFIG.editor.fontSize);
  });

  it('set() updates a value and emits config:changed', () => {
    const changes: Array<{ key: string; oldValue: unknown; newValue: unknown }> = [];
    cfg.on('config:changed', (e) => changes.push(e));

    cfg.set('editor', 'fontSize', 20);
    expect(cfg.getSection('editor').fontSize).toBe(20);
    expect(changes.length).toBe(1);
    expect(changes[0]!.key).toBe('editor.fontSize');
    expect(changes[0]!.newValue).toBe(20);
    expect(changes[0]!.oldValue).toBe(DEFAULT_CONFIG.editor.fontSize);
  });

  it('set() does not emit if value is unchanged', () => {
    const changes: unknown[] = [];
    cfg.on('config:changed', () => changes.push(1));
    cfg.set('editor', 'fontSize', DEFAULT_CONFIG.editor.fontSize); // same value
    expect(changes.length).toBe(0);
  });

  it('reset() restores defaults and emits config:reset', () => {
    let resetFired = false;
    cfg.on('config:reset', () => { resetFired = true; });

    cfg.set('editor', 'fontSize', 99);
    cfg.reset();

    expect(cfg.getSection('editor').fontSize).toBe(DEFAULT_CONFIG.editor.fontSize);
    expect(resetFired).toBe(true);
  });

  it('serialize() returns valid JSON that round-trips', () => {
    cfg.set('editor', 'fontSize', 16);
    const json = cfg.serialize();
    const parsed = JSON.parse(json);
    expect(parsed.editor.fontSize).toBe(16);
  });

  it('load() emits config:loaded event', () => {
    let loaded = false;
    cfg.on('config:loaded', () => { loaded = true; });
    cfg.load({});
    expect(loaded).toBe(true);
  });
});
