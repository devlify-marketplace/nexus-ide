/**
 * @nexus/plugins — Plugin Loader Tests
 */

import { PluginLoader } from '../packages/plugins/src/plugin-loader';
import type { IPluginManifest } from '../packages/plugins/src/plugin-interfaces';

beforeAll(() => {
  jest.spyOn(console, 'log').mockImplementation(() => undefined);
  jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  jest.spyOn(console, 'error').mockImplementation(() => undefined);
});
afterAll(() => jest.restoreAllMocks());

const makeManifest = (id: string): IPluginManifest => ({
  id,
  name: `Plugin ${id}`,
  version: '1.0.0',
  description: 'Test plugin',
  author: 'Test',
  license: 'MIT',
  nexusVersion: '>=1.0.0',
  main: 'index.js',
  processTarget: 'main',
});

describe('PluginLoader', () => {
  let loader: PluginLoader;

  beforeEach(() => { loader = new PluginLoader(); });
  afterEach(() => { loader.dispose(); });

  it('starts with no registered plugins', () => {
    expect(loader.getAll()).toHaveLength(0);
  });

  it('register() adds a plugin entry with state=unloaded', () => {
    loader.register(makeManifest('com.test.alpha'));
    const entries = loader.getAll();
    expect(entries).toHaveLength(1);
    expect(entries[0]!.state).toBe('unloaded');
    expect(entries[0]!.manifest.id).toBe('com.test.alpha');
  });

  it('register() emits plugin:loaded event', () => {
    let fired = false;
    loader.on('plugin:loaded', () => { fired = true; });
    loader.register(makeManifest('com.test.beta'));
    expect(fired).toBe(true);
  });

  it('register() is idempotent for the same id', () => {
    loader.register(makeManifest('com.test.dup'));
    loader.register(makeManifest('com.test.dup')); // should warn, not throw
    expect(loader.getAll()).toHaveLength(1);
  });

  it('getById() returns the entry for a registered plugin', () => {
    loader.register(makeManifest('com.test.gamma'));
    const entry = loader.getById('com.test.gamma');
    expect(entry).toBeDefined();
    expect(entry!.manifest.name).toBe('Plugin com.test.gamma');
  });

  it('getById() returns undefined for unknown id', () => {
    expect(loader.getById('com.unknown')).toBeUndefined();
  });

  it('activate() throws for unregistered plugin', async () => {
    await expect(loader.activate('com.unknown', '/some/path')).rejects.toThrow(/not registered/);
  });

  it('deactivate() on inactive plugin is a no-op', async () => {
    loader.register(makeManifest('com.test.inactive'));
    await expect(loader.deactivate('com.test.inactive')).resolves.toBeUndefined();
  });

  it('getActive() returns only active plugins', () => {
    loader.register(makeManifest('com.test.p1'));
    loader.register(makeManifest('com.test.p2'));
    expect(loader.getActive()).toHaveLength(0); // none activated yet
  });

  it('deactivateAll() is safe with no active plugins', async () => {
    loader.register(makeManifest('com.test.safe'));
    await expect(loader.deactivateAll()).resolves.toBeUndefined();
  });

  it('emit plugin:error when activate() fails', async () => {
    loader.register(makeManifest('com.test.broken'));
    let errorFired = false;
    loader.on('plugin:error', () => { errorFired = true; });

    // Activate with a non-existent entry path — require() will throw
    await expect(
      loader.activate('com.test.broken', '/non/existent/plugin.js')
    ).rejects.toThrow();

    expect(errorFired).toBe(true);
    const entry = loader.getById('com.test.broken');
    expect(entry!.state).toBe('error');
  });
});
