/**
 * @nexus/theme — Theme Engine Tests
 */

import { ThemeEngine } from '../packages/theme/src/theme-engine';
import { NEXUS_DARK_THEME, NEXUS_LIGHT_THEME } from '../packages/theme/src/themes';
import type { ITheme } from '../packages/theme/src/themes';

beforeAll(() => {
  jest.spyOn(console, 'log').mockImplementation(() => undefined);
  jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  jest.spyOn(console, 'error').mockImplementation(() => undefined);
});
afterAll(() => jest.restoreAllMocks());

describe('ThemeEngine', () => {
  let engine: ThemeEngine;

  beforeEach(() => { engine = new ThemeEngine('nexus-dark'); });
  afterEach(() => { engine.dispose(); });

  it('initializes with built-in themes registered', () => {
    const all = engine.getAll();
    const ids = all.map((t) => t.id);
    expect(ids).toContain('nexus-dark');
    expect(ids).toContain('nexus-light');
  });

  it('getActive() returns nexus-dark by default', () => {
    expect(engine.getActive().id).toBe('nexus-dark');
  });

  it('activate() switches the active theme', () => {
    engine.activate('nexus-light');
    expect(engine.getActive().id).toBe('nexus-light');
  });

  it('activate() throws for unknown theme id', () => {
    expect(() => engine.activate('non-existent-theme')).toThrow(/not registered/);
  });

  it('activate() emits theme:changed event', () => {
    let evt: { previous: string; current: string } | null = null;
    engine.on('theme:changed', (e) => { evt = e; });
    engine.activate('nexus-light');
    expect(evt).not.toBeNull();
    expect(evt!.previous).toBe('nexus-dark');
    expect(evt!.current).toBe('nexus-light');
  });

  it('register() adds a custom theme', () => {
    const custom: ITheme = {
      ...NEXUS_DARK_THEME,
      id: 'custom-theme',
      name: 'My Custom Theme',
    };
    engine.register(custom);
    expect(engine.getById('custom-theme')).toBeDefined();
  });

  it('register() emits theme:registered', () => {
    let registered: ITheme | null = null;
    engine.on('theme:registered', (t) => { registered = t; });
    const custom: ITheme = { ...NEXUS_DARK_THEME, id: 'reg-test', name: 'Reg Test' };
    engine.register(custom);
    expect(registered).not.toBeNull();
    expect(registered!.id).toBe('reg-test');
  });

  it('register() throws if id is already taken', () => {
    expect(() => engine.register(NEXUS_DARK_THEME)).toThrow(/already registered/);
  });

  it('register() returns a disposable that unregisters the theme', () => {
    const custom: ITheme = { ...NEXUS_DARK_THEME, id: 'temp-theme', name: 'Temp' };
    const d = engine.register(custom);
    expect(engine.getById('temp-theme')).toBeDefined();
    d.dispose();
    expect(engine.getById('temp-theme')).toBeUndefined();
  });

  it('getById() returns undefined for unknown id', () => {
    expect(engine.getById('ghost')).toBeUndefined();
  });

  it('toCSSVariables() returns a non-empty Record<string, string>', () => {
    const vars = engine.toCSSVariables();
    expect(Object.keys(vars).length).toBeGreaterThan(10);
    // All values must be strings
    for (const val of Object.values(vars)) {
      expect(typeof val).toBe('string');
    }
  });

  it('toCSSVariables() keys start with --nexus-', () => {
    const vars = engine.toCSSVariables();
    for (const key of Object.keys(vars)) {
      expect(key.startsWith('--nexus-')).toBe(true);
    }
  });

  it('generateRootCSS() produces a valid :root { } block', () => {
    const css = engine.generateRootCSS();
    expect(css.startsWith(':root {')).toBe(true);
    expect(css.endsWith('}')).toBe(true);
    expect(css).toContain('--nexus-');
  });

  it('light theme has different background than dark', () => {
    const dark  = engine.toCSSVariables(NEXUS_DARK_THEME);
    const light = engine.toCSSVariables(NEXUS_LIGHT_THEME);
    // Primary backgrounds must differ
    const darkBg  = Object.entries(dark).find(([k]) => k.includes('background') && k.includes('primary'));
    const lightBg = Object.entries(light).find(([k]) => k.includes('background') && k.includes('primary'));
    expect(darkBg?.[1]).not.toBe(lightBg?.[1]);
  });
});
