/**
 * @nexus/cloud — Phase 13 Integration & Unit Tests
 *
 * Covers:
 * 1. Cloud Workspace Lifecycle (Templates, Suspension, Snapshots, Backups)
 * 2. Real-Time Collaboration & Presence (Cursors, Selections, Shared Debug/Terminal)
 * 3. Bidirectional Workspace Sync & Offline CRDT Reconciliation
 * 4. Remote Development target connections (SSH, WSL, Docker, Kubernetes)
 * 5. Access Control (RBAC roles, granular features, file-level overrides)
 * 6. Secure Expiring / Password Protected Sharing Link leases
 * 7. Interactive playback Session Recording
 */

import * as fs from 'fs';
import * as path from 'path';
import { CloudService } from '../packages/cloud/src/services/cloud-service';
import { RemoteHostInfo } from '../packages/cloud/src/models/remote';
import { SessionEvent } from '../packages/cloud/src/models/session';

describe('Phase 13: Cloud Workspace & Collaboration Platform', () => {
  const testDataDir = path.join(__dirname, 'tmp-cloud-test');
  const storagePath = path.join(testDataDir, 'storage');
  const workspacesPath = path.join(testDataDir, 'workspaces');
  
  let service: CloudService;

  beforeAll(() => {
    if (fs.existsSync(testDataDir)) {
      fs.rmSync(testDataDir, { recursive: true, force: true });
    }
    fs.mkdirSync(testDataDir, { recursive: true });
    service = new CloudService({ storagePath, workspacesPath });
  });

  afterAll(() => {
    if (fs.existsSync(testDataDir)) {
      fs.rmSync(testDataDir, { recursive: true, force: true });
    }
  });

  // --- 1. Cloud Workspace Manager Tests ---
  describe('Cloud Workspace Lifecycle & Templates', () => {
    it('should retrieve available templates and create a workspace from a template', async () => {
      const templates = service.workspace.getAvailableTemplates();
      expect(templates.length).toBeGreaterThan(0);
      expect(templates[0].id).toBe('tmpl-node');

      const ws = await service.workspace.create('My Workspace', 'owner-123', 'tmpl-node');
      expect(ws.id).toBeDefined();
      expect(ws.status).toBe('active');
      expect(fs.existsSync(path.join(ws.rootPath, 'settings.json'))).toBe(true);

      const info = service.workspace.getWorkspaceInfo(ws.id);
      expect(info?.name).toBe('My Workspace');
    });

    it('should clone, suspend, and resume workspaces', async () => {
      const ws = await service.workspace.create('Base Workspace', 'owner-123');
      fs.writeFileSync(path.join(ws.rootPath, 'code.js'), 'const a = 1;');

      // Clone
      const clone = await service.workspace.clone(ws.id, 'Cloned Workspace', 'user-456');
      expect(clone.ownerId).toBe('user-456');
      expect(fs.readFileSync(path.join(clone.rootPath, 'code.js'), 'utf-8')).toBe('const a = 1;');

      // Suspend
      await service.workspace.suspend(ws.id);
      let info = service.workspace.getWorkspaceInfo(ws.id);
      expect(info?.status).toBe('suspended');

      // Resume
      await service.workspace.resume(ws.id);
      info = service.workspace.getWorkspaceInfo(ws.id);
      expect(info?.status).toBe('active');
    });

    it('should backup and restore workspaces with encryption', async () => {
      const ws = await service.workspace.create('Secured Space', 'owner-123');
      fs.writeFileSync(path.join(ws.rootPath, 'secret.txt'), 'super-secret-data');

      const backup = await service.workspace.backup(ws.id, 'passphrase-123');
      expect(backup.encrypted).toBe(true);
      expect(fs.existsSync(backup.storageUrl)).toBe(true);

      // Restore to a new workspace
      const restoreWs = await service.workspace.create('Restored Space', 'owner-123');
      await service.workspace.restore(backup.id, restoreWs.id, 'passphrase-123');

      expect(fs.readFileSync(path.join(restoreWs.rootPath, 'secret.txt'), 'utf-8')).toBe('super-secret-data');
    });

    it('should create and restore incremental file snapshots', async () => {
      const files = new Map<string, Buffer>();
      files.set('app.ts', Buffer.from('console.log("hello");'));
      files.set('config.json', Buffer.from('{"port":3000}'));

      const snap = await service.storage.snapshot('ws-1', files);
      expect(snap.id).toBeDefined();
      expect(snap.sizeBytes).toBeGreaterThan(0);

      const restoredFiles = await service.storage.restoreSnapshot(snap.id);
      expect(restoredFiles.get('app.ts')?.toString()).toBe('console.log("hello");');
      expect(restoredFiles.get('config.json')?.toString()).toBe('{"port":3000}');
    });
  });

  // --- 2. Real-Time Collaboration & Presence Tests ---
  describe('Real-Time Collaboration & User Presence', () => {
    const wsId = 'ws-collab-1';

    it('should sync cursor positions and selection ranges', () => {
      service.collaboration.updateCursor(wsId, {
        userId: 'user-1',
        filePath: 'src/main.ts',
        line: 15,
        ch: 5,
        updatedAt: Date.now(),
      });

      const cursors = service.collaboration.getActiveCursors(wsId);
      expect(cursors).toHaveLength(1);
      expect(cursors[0].userId).toBe('user-1');
      expect(cursors[0].line).toBe(15);

      service.collaboration.updateSelection(wsId, {
        userId: 'user-2',
        filePath: 'src/main.ts',
        startLine: 1,
        startCh: 0,
        endLine: 2,
        endCh: 10,
      });

      const selections = service.collaboration.getActiveSelections(wsId);
      expect(selections).toHaveLength(1);
      expect(selections[0].userId).toBe('user-2');
      expect(selections[0].endLine).toBe(2);
    });

    it('should track user statuses, typing activity, and network quality', () => {
      service.presence.update('user-1', {
        username: 'Alex',
        status: 'online',
        activeFile: 'index.js',
        voiceActive: true,
        connectionQuality: 'good',
      });

      service.presence.update('user-2', {
        username: 'Bob',
        status: 'invisible', // privacy mode
        activeFile: 'secret.txt',
        voiceActive: false,
        connectionQuality: 'fair',
      });

      const activeUsers = service.presence.getActiveUsers();
      // user-2 is invisible, should be filtered out
      expect(activeUsers.map(u => u.userId)).toContain('user-1');
      expect(activeUsers.map(u => u.userId)).not.toContain('user-2');

      expect(service.presence.getUserConnectionQuality('user-1')).toBe('good');
      expect(service.presence.getUserConnectionQuality('user-2')).toBe('fair');

      // Set user-1 offline
      service.presence.setOffline('user-1');
      expect(service.presence.getActiveUsers()).toHaveLength(0);
    });

    it('should manage shared terminals and check access controls', () => {
      const term = service.collaboration.initTerminal('term-123', 'owner-1');
      expect(term.sessionId).toBe('term-123');

      service.collaboration.joinTerminal('term-123', 'dev-1', false); // read-write
      service.collaboration.joinTerminal('term-123', 'guest-1', true); // read-only

      service.collaboration.runTerminalCommand('term-123', 'dev-1', 'npm run dev');
      
      const session = service.collaboration.getTerminal('term-123');
      expect(session?.commandHistory).toContain('dev-1: npm run dev');

      // Guest running commands should fail
      expect(() => {
        service.collaboration.runTerminalCommand('term-123', 'guest-1', 'rm -rf /');
      }).toThrow(/Permission denied/);
    });

    it('should replicate debug steps and breakpoint sync', () => {
      service.collaboration.syncDebug(wsId, {
        paused: true,
        breakpoints: [{ filePath: 'src/main.ts', line: 12, enabled: true }],
      });

      let dbg = service.collaboration.getDebug(wsId);
      expect(dbg?.paused).toBe(true);
      expect(dbg?.breakpoints).toHaveLength(1);

      service.collaboration.syncDebug(wsId, {
        variables: { age: 30 },
      });

      dbg = service.collaboration.getDebug(wsId);
      expect(dbg?.variables.age).toBe(30);
    });
  });

  // --- 3. Workspace Synchronization Tests ---
  describe('Workspace Synchronization & Offline Support', () => {
    it('should update state in-memory when online', () => {
      service.sync.updateSetting('editor.fontSize', 14, 'client-1');
      expect(service.sync.getSettings()['editor.fontSize']).toBe(14);

      service.sync.updateFile('app.js', 'console.log("A");');
      expect(service.sync.getFileContent('app.js')).toBe('console.log("A");');
    });

    it('should buffer changes when offline and reconcile via CRDT on reconnection', () => {
      service.sync.setOnlineStatus(false);
      expect(service.sync.isOnline()).toBe(false);

      // Do offline edits
      service.sync.updateSetting('editor.fontSize', 16, 'client-1');
      service.sync.updateFile('app.js', 'console.log("Offline Client Edits");');
      service.sync.setTheme('dracula');

      expect(service.sync.getOfflineQueue().length).toBe(3);

      // Reconnect and pass server state
      const serverState = {
        settings: {
          'editor.tabSize': 4,
          'editor.fontSize': 12, // conflicting setting
        },
        theme: 'monokai',
        files: {
          'app.js': 'console.log("Server Edits");',
        },
      };

      service.sync.setOnlineStatus(true, serverState);
      expect(service.sync.isOnline()).toBe(true);
      expect(service.sync.getOfflineQueue()).toHaveLength(0);

      // Setting check: client-side offline action was newer and LWW resolves it
      expect(service.sync.getSettings()['editor.fontSize']).toBe(16);
      expect(service.sync.getSettings()['editor.tabSize']).toBe(4);

      // Theme check: client theme overrides server
      expect(service.sync.getTheme()).toBe('dracula');

      // File CRDT check: verify content is merged/integrated
      const finalContent = service.sync.getFileContent('app.js');
      expect(finalContent).toBeDefined();
      expect(finalContent).toContain('Offline Client Edits');
      expect(finalContent).toContain('Server Edits');
    });
  });

  // --- 4. Remote Development Tests ---
  describe('Remote Development Connector', () => {
    const host: RemoteHostInfo = {
      id: 'host-ssh-1',
      name: 'GCP Linux Server',
      type: 'ssh',
      config: {
        ssh: { host: '10.0.0.5', port: 22, username: 'dev' },
      },
      status: 'offline',
      os: 'linux',
      arch: 'x64',
      rootDir: '/home/dev/workspace',
    };

    it('should connect to remote targets, run commands, and perform FS reads/writes', async () => {
      await service.remoteDev.connectHost(host);
      expect(host.status).toBe('online');

      const cmd1 = await service.remoteDev.runCommand(host.id, 'node -v');
      expect(cmd1.stdout).toContain('v20.11.0');

      const cmd2 = await service.remoteDev.runCommand(host.id, 'error-cmd');
      expect(cmd2.exitCode).toBe(127);
      expect(cmd2.stderr).toContain('command not found');

      // Remote FS operations
      await service.remoteDev.writeFile(host.id, '/home/dev/workspace/index.js', 'console.log("remote");');
      const content = await service.remoteDev.readFile(host.id, '/home/dev/workspace/index.js');
      expect(content).toBe('console.log("remote");');

      service.remoteDev.disconnectHost(host.id);
      expect(host.status).toBe('offline');
    });

    it('should manage interactive terminal shell streams', async () => {
      await service.remoteDev.connectHost(host);
      const term = await service.remoteDev.startTerminal(host.id, 80, 24);

      let output = '';
      term.onData(data => {
        output += data;
      });

      term.write('ls\r');
      expect(output).toContain('nexus-remote-shell$ ls');

      term.resize(100, 30);
      service.remoteDev.disconnectHost(host.id);
    });
  });

  // --- 5. Access Control Tests (RBAC) ---
  describe('Authorization Rules & Overrides', () => {
    it('should enforce role-based action privileges', () => {
      expect(service.authz.canPerformAction('Owner', 'workspace.delete')).toBe(true);
      expect(service.authz.canPerformAction('Developer', 'workspace.delete')).toBe(false);
      expect(service.authz.canPerformAction('ReadOnly', 'file.write')).toBe(false);
      expect(service.authz.canPerformAction('Maintainer', 'file.delete')).toBe(true);
    });

    it('should validate granular file overrides', () => {
      const userId = 'u-tester';
      const role = 'Developer';
      const file = 'src/confidential.key';

      // Default Developer has write access to files
      expect(service.authz.canAccessFile(userId, role, file, 'write')).toBe(true);

      // Lock file to read-only override
      service.authz.setFileOverride(file, userId, ['read']);
      expect(service.authz.canAccessFile(userId, role, file, 'write')).toBe(false);
      expect(service.authz.canAccessFile(userId, role, file, 'read')).toBe(true);
    });
  });

  // --- 6. Secure Expiring Link Sharing Tests ---
  describe('Secure Sharing Tokens', () => {
    it('should validate link options and expire token leases', () => {
      const link = service.sharing.generateLink('ws-1', 'Developer', {
        password: 'secure-pass-123',
        expiresInMs: 100, // short duration
      });

      expect(link.token).toBeDefined();

      // Successful validation
      const auth = service.sharing.accessLink(link.token, 'secure-pass-123');
      expect(auth.workspaceId).toBe('ws-1');
      expect(auth.role).toBe('Developer');

      // Failure due to wrong password
      expect(() => {
        service.sharing.accessLink(link.token, 'wrong-pass');
      }).toThrow(/Incorrect password/);
    });

    it('should throw error for expired or revoked links', async () => {
      const link = service.sharing.generateLink('ws-1', 'Developer', {
        expiresInMs: 50,
      });

      // Wait for expiration
      await new Promise(resolve => setTimeout(resolve, 60));

      expect(() => {
        service.sharing.accessLink(link.token);
      }).toThrow(/expired/);

      // Revocation
      const freshLink = service.sharing.generateLink('ws-1', 'Guest');
      service.sharing.revoke(freshLink.token);

      expect(() => {
        service.sharing.accessLink(freshLink.token);
      }).toThrow(/revoked/);
    });
  });

  // --- 7. Session Recording & Replay Tests ---
  describe('Session Event Recording & Playback', () => {
    it('should record editor activities and replay logs', async () => {
      const recId = service.session.start('ws-1', 'creator-1');

      service.session.record('edit', 'creator-1', { file: 'index.js', text: 'a' });
      service.session.record('terminal', 'creator-1', { cmd: 'ls' });
      service.session.record('debug', 'creator-1', { step: 'over' });

      const metadata = service.session.stop();
      expect(metadata.eventsCount).toBe(3);

      const events: SessionEvent[] = [];
      await service.session.play(recId, ev => {
        events.push(ev);
      }, { immediate: true });

      expect(events).toHaveLength(3);
      expect(events[0].type).toBe('edit');
      expect(events[1].payload.cmd).toBe('ls');
    });
  });
});
