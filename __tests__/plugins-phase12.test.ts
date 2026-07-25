/**
 * @nexus/plugins — Phase 12 Plugin Platform Tests
 */

import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';

import { PluginService } from '../packages/plugins/src/services/plugin-service';
import { SandboxContext } from '../packages/plugins/src/sandbox/sandbox-context';
import { PermissionEngine } from '../packages/plugins/src/permissions/permission-engine';
import { ManifestValidator } from '../packages/plugins/src/validator/manifest-validator';
import { SignatureVerifier } from '../packages/plugins/src/installer/signature-verifier';
import { DependencyResolver } from '../packages/plugins/src/lifecycle/dependency-resolver';
import {
  MemoryPluginStorage,
  PersistentPluginStorage,
  EncryptedPluginStorage,
} from '../packages/plugins/src/storage/plugin-storage';
import { MarketplaceClient } from '../packages/plugins/src/marketplace/marketplace-client';
import type { IPluginManifest } from '../packages/plugins/src/models/plugin-manifest';

const tempDir = path.join(__dirname, 'tmp-plugins-test');

beforeAll(() => {
  if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir, { recursive: true });
  }
  // Mute console logs to keep output clean
  jest.spyOn(console, 'log').mockImplementation(() => {});
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  jest.spyOn(console, 'error').mockImplementation(() => {});
  jest.spyOn(console, 'info').mockImplementation(() => {});
});

afterAll(() => {
  jest.restoreAllMocks();
  if (fs.existsSync(tempDir)) {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
});

const makeValidManifest = (id: string): IPluginManifest => ({
  id,
  name: `Plugin ${id}`,
  version: '1.0.0',
  description: 'A valid test plugin description.',
  author: 'Nexus Team',
  license: 'MIT',
  nexusVersion: '>=1.0.0',
  main: 'index.js',
  processTarget: 'main',
  categories: ['productivity'],
  keywords: ['test', 'plugin'],
  activationEvents: ['onStartup'],
  permissions: ['workspace.read', 'filesystem.read'],
});

describe('Phase 12: Plugin Platform', () => {

  // ─── 1. Manifest Validator ──────────────────────────────────────────────────
  describe('ManifestValidator', () => {
    let validator: ManifestValidator;

    beforeEach(() => {
      validator = new ManifestValidator();
    });

    it('should validate a correct manifest successfully', () => {
      const manifest = makeValidManifest('com.nexus.test');
      const res = validator.validate(manifest);
      expect(res.valid).toBe(true);
      expect(res.errors).toHaveLength(0);
    });

    it('should reject manifest with missing required fields', () => {
      const invalid: Partial<IPluginManifest> = {
        id: 'com.nexus.invalid',
        name: 'Invalid Plugin',
      };
      const res = validator.validate(invalid);
      expect(res.valid).toBe(false);
      expect(res.errors.some(e => e.includes('version'))).toBe(true);
      expect(res.errors.some(e => e.includes('description'))).toBe(true);
    });

    it('should reject manifest with invalid SemVer or ID format', () => {
      const manifest = {
        ...makeValidManifest('com.nexus.bad'),
        version: '1.0', // invalid semver
        id: 'bad id with spaces', // invalid id
      };
      const res = validator.validate(manifest);
      expect(res.valid).toBe(false);
      expect(res.errors.some(e => e.includes('version'))).toBe(true);
      expect(res.errors.some(e => e.includes('id'))).toBe(true);
    });

    it('should issue warnings for missing recommended fields', () => {
      const manifest = {
        ...makeValidManifest('com.nexus.warn'),
        homepage: undefined,
        repository: undefined,
        icon: undefined,
      };
      const res = validator.validate(manifest);
      expect(res.valid).toBe(true); // Still valid!
      expect(res.warnings).toHaveLength(3); // homepage, repository, icon
    });
  });

  // ─── 2. Sandbox Context ─────────────────────────────────────────────────────
  describe('SandboxContext', () => {
    it('should execute basic Javascript expressions inside sandbox', () => {
      const sandbox = new SandboxContext();
      const res = sandbox.run<number>('1 + 2');
      expect(res.result).toBe(3);
      expect(res.duration).toBeGreaterThanOrEqual(0);
      expect(res.timedOut).toBe(false);
      expect(res.error).toBeUndefined();
    });

    it('should expose allowed globals', () => {
      const sandbox = new SandboxContext({ extraGlobals: { value: 42 } });
      const res = sandbox.run<number>('value * 2');
      expect(res.result).toBe(84);
    });

    it('should block process.env by default', () => {
      const sandbox = new SandboxContext();
      const res = sandbox.run('process.env');
      expect(res.error).toBeDefined();
    });

    it('should allow process.env when configured', () => {
      const sandbox = new SandboxContext({ allowProcessEnv: true });
      const res = sandbox.run<string>('process.env.NODE_ENV');
      expect(res.error).toBeUndefined();
    });

    it('should block standard timers', () => {
      const sandbox = new SandboxContext();
      const res = sandbox.run('setTimeout(() => {}, 10)');
      expect(res.error).toBeDefined();
    });

    it('should handle runtime syntax/execution errors', () => {
      const sandbox = new SandboxContext();
      const res = sandbox.run('nonexistentFunction()');
      expect(res.error).toBeDefined();
      expect(res.result).toBeUndefined();
    });
  });

  // ─── 3. Permission Engine ───────────────────────────────────────────────────
  describe('PermissionEngine', () => {
    let engine: PermissionEngine;

    beforeEach(() => {
      engine = new PermissionEngine();
    });

    it('should auto-grant low risk permissions', () => {
      const evaluated = engine.evaluate('plugin-a', ['workspace.read', 'filesystem.write']);
      expect(evaluated.autoGranted).toContain('workspace.read');
      expect(evaluated.pendingApproval).toContain('filesystem.write');

      expect(engine.check('plugin-a', 'workspace.read')).toBe(true);
      expect(engine.check('plugin-a', 'filesystem.write')).toBe(false);
    });

    it('should grant and deny permissions', () => {
      engine.grant('plugin-a', 'filesystem.write');
      expect(engine.check('plugin-a', 'filesystem.write')).toBe(true);

      engine.deny('plugin-a', 'filesystem.write');
      expect(engine.check('plugin-a', 'filesystem.write')).toBe(false);
    });

    it('should revoke granted permissions', () => {
      engine.grant('plugin-a', 'terminal.spawn');
      expect(engine.check('plugin-a', 'terminal.spawn')).toBe(true);

      engine.revoke('plugin-a', 'terminal.spawn');
      expect(engine.check('plugin-a', 'terminal.spawn')).toBe(false);
    });

    it('should build an audit log of all decisions', () => {
      engine.grant('plugin-b', 'workspace.read', 'auto');
      engine.evaluate('plugin-b', ['filesystem.write']);
      engine.grant('plugin-b', 'filesystem.write', 'user');

      const log = engine.getAuditLog();
      expect(log.length).toBeGreaterThanOrEqual(3);
      expect(log.some(e => e.pluginId === 'plugin-b' && e.action === 'granted' && e.grantedBy === 'auto')).toBe(true);
      expect(log.some(e => e.pluginId === 'plugin-b' && e.action === 'requested')).toBe(true);
      expect(log.some(e => e.pluginId === 'plugin-b' && e.action === 'granted' && e.grantedBy === 'user')).toBe(true);
    });
  });

  // ─── 4. Dependency Resolver ─────────────────────────────────────────────────
  describe('DependencyResolver', () => {
    let resolver: DependencyResolver;

    beforeEach(() => {
      resolver = new DependencyResolver();
    });

    it('should resolve dependencies in topological order', () => {
      const pA = { ...makeValidManifest('plugin-a'), dependencies: [] };
      const pB = { ...makeValidManifest('plugin-b'), dependencies: ['plugin-a'] };
      const pC = { ...makeValidManifest('plugin-c'), dependencies: ['plugin-b'] };

      const res = resolver.resolve([pC, pB, pA]);
      expect(res.order).toEqual(['plugin-a', 'plugin-b', 'plugin-c']);
      expect(res.missing).toHaveLength(0);
      expect(res.circular).toHaveLength(0);
    });

    it('should flag missing dependencies', () => {
      const pA = { ...makeValidManifest('plugin-a'), dependencies: ['non-existent'] };
      const res = resolver.resolve([pA]);
      expect(res.missing).toContain("plugin-a requires 'non-existent' which is not installed");
    });

    it('should flag circular dependencies', () => {
      const pA = { ...makeValidManifest('plugin-a'), dependencies: ['plugin-b'] };
      const pB = { ...makeValidManifest('plugin-b'), dependencies: ['plugin-a'] };

      const res = resolver.resolve([pA, pB]);
      expect(res.circular.length).toBeGreaterThan(0);
      expect(res.circular[0]).toContain('plugin-a');
      expect(res.circular[0]).toContain('plugin-b');
    });
  });

  // ─── 5. Signature Verifier ──────────────────────────────────────────────────
  describe('SignatureVerifier', () => {
    let verifier: SignatureVerifier;

    beforeEach(() => {
      verifier = new SignatureVerifier();
    });

    it('should verify hashes of raw buffers', () => {
      const buf = Buffer.from('hello world');
      const expected = crypto.createHash('sha256').update(buf).digest('hex');
      expect(verifier.verifyBuffer(buf, expected)).toBe(true);
      expect(verifier.verifyBuffer(buf, 'wronghash')).toBe(false);
    });

    it('should verify file hashes correctly', () => {
      const filePath = path.join(tempDir, 'test-hash-file.txt');
      fs.writeFileSync(filePath, 'nexus signature test', 'utf-8');

      const expected = crypto.createHash('sha256').update('nexus signature test').digest('hex');
      const result = verifier.verify(filePath, expected);

      expect(result.valid).toBe(true);
      expect(result.computedHash).toBe(expected);

      const badResult = verifier.verify(filePath, 'wronghash');
      expect(badResult.valid).toBe(false);
      expect(badResult.reason).toContain('Hash mismatch');
    });
  });

  // ─── 6. Plugin Storage ──────────────────────────────────────────────────────
  describe('PluginStorage', () => {
    it('MemoryPluginStorage should support basic operations', () => {
      const storage = new MemoryPluginStorage();
      storage.set('foo', 'bar');
      expect(storage.get('foo')).toBe('bar');
      expect(storage.keys()).toContain('foo');

      storage.delete('foo');
      expect(storage.get('foo')).toBeUndefined();

      storage.set('a', 1);
      storage.set('b', 2);
      storage.clear();
      expect(storage.keys()).toHaveLength(0);
    });

    it('PersistentPluginStorage should write/read to disk', () => {
      const storage = new PersistentPluginStorage(tempDir, 'test-plugin-scoped');
      storage.set('theme', 'dark');
      storage.flush();

      // Read back with a new instance
      const storage2 = new PersistentPluginStorage(tempDir, 'test-plugin-scoped');
      expect(storage2.get('theme')).toBe('dark');

      storage2.delete('theme');
      storage2.flush();

      const storage3 = new PersistentPluginStorage(tempDir, 'test-plugin-scoped');
      expect(storage3.get('theme')).toBeUndefined();
    });

    it('EncryptedPluginStorage should securely encrypt secrets', () => {
      const storage = new EncryptedPluginStorage(tempDir, 'test-secret-plugin');
      storage.setSecret('apiKey', 'super-secret-token-123');
      storage.flush();

      // Verify that the secret is NOT written in plaintext in the JSON file
      const filePath = path.join(tempDir, 'test-secret-plugin.json');
      const rawFileContent = fs.readFileSync(filePath, 'utf-8');
      expect(rawFileContent).not.toContain('super-secret-token-123');
      expect(rawFileContent).toContain('__secret__apiKey');

      // Decrypt it with a new storage instance
      const storage2 = new EncryptedPluginStorage(tempDir, 'test-secret-plugin');
      expect(storage2.getSecret('apiKey')).toBe('super-secret-token-123');
    });
  });

  // ─── 7. Marketplace Client ──────────────────────────────────────────────────
  describe('MarketplaceClient', () => {
    let client: MarketplaceClient;

    beforeEach(() => {
      client = new MarketplaceClient('http://localhost:9999/api/v1');
    });

    it('should construct with correct base URL', () => {
      expect((client as any)._baseUrl).toBe('http://localhost:9999/api/v1');
    });

    it('should perform mocked search', async () => {
      const mockResult = {
        plugins: [
          { id: 'com.test.theme', name: 'Mock Theme', version: '1.0.0', author: 'Nexus' }
        ],
        total: 1,
        page: 1,
        pages: 1
      };

      jest.spyOn(client as any, '_get').mockResolvedValue(mockResult);

      const searchRes = await client.search({ query: 'theme', limit: 20 });
      expect(searchRes.plugins).toHaveLength(1);
      expect(searchRes.plugins[0]!.id).toBe('com.test.theme');
      expect((client as any)._get).toHaveBeenCalledWith('/plugins?q=theme&limit=20');
    });

    it('should perform mocked getPlugin', async () => {
      const mockPlugin = {
        id: 'com.test.plugin',
        name: 'Mock Plugin',
        version: '2.0.0'
      };

      jest.spyOn(client as any, '_get').mockResolvedValue(mockPlugin);

      const plugin = await client.getPlugin('com.test.plugin');
      expect(plugin.name).toBe('Mock Plugin');
      expect(plugin.version).toBe('2.0.0');
    });
  });

  // ─── 8. Plugin Service Integration ──────────────────────────────────────────
  describe('PluginService & Runtime Integration', () => {
    let service: PluginService;
    const testDataDir = path.join(tempDir, 'service-data');

    beforeEach(() => {
      service = new PluginService({
        dataDir: testDataDir,
        autoUpdate: false,
      });
    });

    afterEach(async () => {
      await service.stop();
    });

    it('should instantiate all underlying managers and clients', () => {
      expect(service.registry).toBeDefined();
      expect(service.runtime).toBeDefined();
      expect(service.permissions).toBeDefined();
      expect(service.installer).toBeDefined();
      expect(service.updater).toBeDefined();
      expect(service.marketplace).toBeDefined();
      expect(service.events).toBeDefined();
      expect(service.analytics).toBeDefined();
    });

    it('should install and activate a plugin from a manifest', async () => {
      const manifest = makeValidManifest('com.nexus.integration');
      
      // Write a mock index.js entry module in the install directory
      const installPath = path.join(testDataDir, 'installed', manifest.id);
      fs.mkdirSync(installPath, { recursive: true });
      
      const jsContent = `
        module.exports = {
          activate: function(context) {
            context.api.storage.set('activated', true);
            context.subscriptions.push({
              dispose: function() {
                context.api.storage.set('disposed', true);
              }
            });
          },
          deactivate: function() {}
        };
      `;
      fs.writeFileSync(path.join(installPath, 'index.js'), jsContent, 'utf-8');

      // Install it
      const installResult = await service.install(manifest);
      expect(installResult.success).toBe(true);
      expect(installResult.manifest).toBeDefined();
      expect(installResult.installPath).toBeDefined();

      // Check registry state
      const entry = service.getPlugin(manifest.id);
      expect(entry).toBeDefined();
      expect(entry!.state).toBe('active');

      // Check that the mock plugin code ran and used the storage API
      const storage = entry!.context!.api.storage;
      expect(storage.get('activated')).toBe(true);

      // Stop service and verify deactivation & subscription disposal
      await service.stop();
      expect(entry!.state).toBe('disabled');
      expect(storage.get('disposed')).toBe(true);
    });

    it('should support event bus communication between plugins', async () => {
      // Create two plugins, plugin A and plugin B
      const manifestA = makeValidManifest('com.nexus.pluginA');
      const manifestB = makeValidManifest('com.nexus.pluginB');

      // Setup directories
      const installPathA = path.join(testDataDir, 'installed', manifestA.id);
      const installPathB = path.join(testDataDir, 'installed', manifestB.id);
      fs.mkdirSync(installPathA, { recursive: true });
      fs.mkdirSync(installPathB, { recursive: true });

      // Plugin A posts an event.
      const jsA = `
        module.exports = {
          activate: function(context) {
            context.api.events.emit('custom:event', { foo: 'bar' });
          }
        };
      `;

      // Plugin B listens to event.
      const jsB = `
        module.exports = {
          activate: function(context) {
            context.api.events.on('custom:event', function(data) {
              context.api.storage.set('receivedData', data);
            });
          }
        };
      `;

      fs.writeFileSync(path.join(installPathA, 'index.js'), jsA, 'utf-8');
      fs.writeFileSync(path.join(installPathB, 'index.js'), jsB, 'utf-8');

      // Install & activate B first so it starts listening
      await service.install(manifestB);
      // Install & activate A which triggers the event
      await service.install(manifestA);

      // Verify that B received the message from A
      const entryB = service.getPlugin(manifestB.id);
      const received = entryB!.context!.api.storage.get('receivedData');
      expect(received).toEqual({ foo: 'bar' });
    });

    it('should hot-reload a plugin dynamically', async () => {
      const manifest = makeValidManifest('com.nexus.hotreload');
      const installPath = path.join(testDataDir, 'installed', manifest.id);
      fs.mkdirSync(installPath, { recursive: true });

      // Initial version of plugin A
      const jsV1 = `
        module.exports = {
          activate: function(context) {
            context.api.storage.set('version', 'v1');
          }
        };
      `;
      fs.writeFileSync(path.join(installPath, 'index.js'), jsV1, 'utf-8');

      await service.install(manifest);
      const entry = service.getPlugin(manifest.id)!;
      expect(entry.context!.api.storage.get('version')).toBe('v1');

      // Update plugin A module content
      const jsV2 = `
        module.exports = {
          activate: function(context) {
            context.api.storage.set('version', 'v2');
          }
        };
      `;
      fs.writeFileSync(path.join(installPath, 'index.js'), jsV2, 'utf-8');

      // Reload
      await service.reload(manifest.id);

      // Verify reloaded instance executed the new code
      const entryReloaded = service.getPlugin(manifest.id)!;
      expect(entryReloaded.context!.api.storage.get('version')).toBe('v2');
    });

    it('should track analytics telemetry for lifecycle events', async () => {
      const manifest = makeValidManifest('com.nexus.telemetry');
      const installPath = path.join(testDataDir, 'installed', manifest.id);
      fs.mkdirSync(installPath, { recursive: true });
      fs.writeFileSync(path.join(installPath, 'index.js'), 'module.exports = { activate: function() {} };', 'utf-8');

      await service.install(manifest);
      await service.disable(manifest.id);

      const summary = service.getAnalyticsSummary();
      expect(summary.install).toBeGreaterThanOrEqual(1);
      expect(summary.activate).toBeGreaterThanOrEqual(1);
      expect(summary.deactivate).toBeGreaterThanOrEqual(1);
    });

    it('should uninstall a plugin and remove its resources', async () => {
      const manifest = makeValidManifest('com.nexus.uninstall');
      const installPath = path.join(testDataDir, 'installed', manifest.id);
      fs.mkdirSync(installPath, { recursive: true });
      fs.writeFileSync(path.join(installPath, 'index.js'), 'module.exports = { activate: function() {} };', 'utf-8');

      await service.install(manifest);
      expect(service.getPlugin(manifest.id)).toBeDefined();

      const success = await service.uninstall(manifest.id);
      expect(success).toBe(true);
      expect(service.getPlugin(manifest.id)).toBeUndefined();
      expect(fs.existsSync(installPath)).toBe(false);
    });
  });
});
