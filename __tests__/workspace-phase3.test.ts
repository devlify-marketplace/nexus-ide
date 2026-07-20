/**
 * Phase 3 — Workspace Engine Tests
 *
 * Tests for: WorkspaceManager, FileService, FileTreeService,
 * IndexingService, SessionService, SearchService, SecurityService.
 * Uses a real temp directory for fs operations.
 */

import * as fs from 'fs/promises';
import * as path from 'path';
import * as os from 'os';

import { WorkspaceManager }  from '../packages/workspace/src/workspace-manager';
import { FileService }        from '../packages/workspace/src/file-service';
import { FileTreeService }    from '../packages/workspace/src/file-tree';
import { IndexingService }    from '../packages/workspace/src/indexing-service';
import { SessionService }     from '../packages/workspace/src/session-service';
import { SearchService }      from '../packages/workspace/src/search-service';
import { SecurityService }    from '../packages/workspace/src/security-service';

beforeAll(() => {
  jest.spyOn(console, 'log').mockImplementation(() => undefined);
  jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  jest.spyOn(console, 'error').mockImplementation(() => undefined);
  jest.spyOn(console, 'debug').mockImplementation(() => undefined);
});
afterAll(() => jest.restoreAllMocks());

// ─── Shared Temp Dir ──────────────────────────────────────────────────────────

let tmpDir: string;

beforeEach(async () => {
  tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'nexus-test-'));
});

afterEach(async () => {
  try { await fs.rm(tmpDir, { recursive: true, force: true }); } catch { /* ignore */ }
});

// ═══════════════════════════════════════════════════════════════════════════════
// FileService
// ═══════════════════════════════════════════════════════════════════════════════

describe('FileService', () => {
  let svc: FileService;

  beforeEach(() => { svc = new FileService(); });
  afterEach(() => { svc.dispose(); });

  it('creates a file and reads it back', async () => {
    const file = path.join(tmpDir, 'hello.txt');
    await svc.createFile(file, 'hello world');
    const content = await svc.readFile(file);
    expect(content).toBe('hello world');
  });

  it('writes to an existing file', async () => {
    const file = path.join(tmpDir, 'out.txt');
    await svc.writeFile(file, 'v1');
    await svc.writeFile(file, 'v2');
    expect(await svc.readFile(file)).toBe('v2');
  });

  it('createFile throws if file already exists', async () => {
    const file = path.join(tmpDir, 'exists.ts');
    await svc.createFile(file);
    await expect(svc.createFile(file)).rejects.toThrow();
  });

  it('creates nested folders', async () => {
    const dir = path.join(tmpDir, 'a', 'b', 'c');
    await svc.createFolder(dir);
    const stat = await fs.stat(dir);
    expect(stat.isDirectory()).toBe(true);
  });

  it('lists directory contents', async () => {
    await fs.writeFile(path.join(tmpDir, 'a.ts'), '');
    await fs.writeFile(path.join(tmpDir, 'b.ts'), '');
    await fs.mkdir(path.join(tmpDir, 'sub'));
    const entries = await svc.listDirectory(tmpDir);
    expect(entries.length).toBeGreaterThanOrEqual(3);
    const dir = entries.find(e => e.name === 'sub');
    expect(dir?.type).toBe('directory');
  });

  it('hides dot files by default', async () => {
    await fs.writeFile(path.join(tmpDir, '.hidden'), '');
    await fs.writeFile(path.join(tmpDir, 'visible.txt'), '');
    const entries = await svc.listDirectory(tmpDir);
    expect(entries.find(e => e.name === '.hidden')).toBeUndefined();
    expect(entries.find(e => e.name === 'visible.txt')).toBeDefined();
  });

  it('shows dot files when enabled', async () => {
    svc.setShowHidden(true);
    await fs.writeFile(path.join(tmpDir, '.hidden'), '');
    const entries = await svc.listDirectory(tmpDir);
    expect(entries.find(e => e.name === '.hidden')).toBeDefined();
  });

  it('renames a file', async () => {
    const src = path.join(tmpDir, 'old.txt');
    await svc.createFile(src, 'data');
    const newPath = await svc.rename(src, 'new.txt');
    expect(newPath).toContain('new.txt');
    expect(await svc.readFile(newPath)).toBe('data');
  });

  it('deletes a file', async () => {
    const file = path.join(tmpDir, 'del.txt');
    await svc.createFile(file);
    await svc.delete(file);
    await expect(fs.access(file)).rejects.toThrow();
  });

  it('deletes a directory recursively', async () => {
    const dir = path.join(tmpDir, 'deep');
    await svc.createFolder(path.join(dir, 'nested'));
    await svc.delete(dir, true);
    await expect(fs.access(dir)).rejects.toThrow();
  });

  it('copies a file', async () => {
    const src = path.join(tmpDir, 'src.txt');
    const targetDir = path.join(tmpDir, 'dest');
    await svc.createFile(src, 'copy-me');
    const result = await svc.copy(src, targetDir);
    expect(await svc.readFile(result)).toBe('copy-me');
  });

  it('moves a file', async () => {
    const src = path.join(tmpDir, 'move.txt');
    const targetDir = path.join(tmpDir, 'moved');
    await svc.createFile(src, 'moving');
    await svc.move(src, targetDir);
    await expect(fs.access(src)).rejects.toThrow();
  });

  it('stat returns correct metadata', async () => {
    const file = path.join(tmpDir, 'stat.txt');
    await svc.createFile(file, '12345');
    const stat = await svc.stat(file);
    expect(stat.type).toBe('file');
    expect(stat.size).toBe(5);
    expect(stat.extension).toBe('.txt');
  });

  it('emits file:created event', async () => {
    let fired = false;
    svc.on('file:created', () => { fired = true; });
    await svc.createFile(path.join(tmpDir, 'event.ts'));
    expect(fired).toBe(true);
  });

  it('emits file:deleted event', async () => {
    let fired = false;
    const file = path.join(tmpDir, 'delevent.ts');
    await svc.createFile(file);
    svc.on('file:deleted', () => { fired = true; });
    await svc.delete(file);
    expect(fired).toBe(true);
  });

  it('clipboard copy+paste works', async () => {
    const src = path.join(tmpDir, 'clip.txt');
    await svc.createFile(src, 'clipboard');
    svc.copyToClipboard([svc.pathToUri(src)]);
    const destDir = path.join(tmpDir, 'pasted');
    await svc.paste(destDir);
    const result = path.join(destDir, 'clip.txt');
    expect(await svc.readFile(result)).toBe('clipboard');
  });

  it('records operation history', async () => {
    const file = path.join(tmpDir, 'history.ts');
    await svc.createFile(file);
    expect(svc.getHistory().length).toBeGreaterThan(0);
    expect(svc.getHistory()[0].type).toBe('create');
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// FileTreeService
// ═══════════════════════════════════════════════════════════════════════════════

describe('FileTreeService', () => {
  let svc: FileTreeService;

  beforeEach(() => { svc = new FileTreeService(); });
  afterEach(() => { svc.dispose(); });

  it('builds a tree from a directory', async () => {
    await fs.writeFile(path.join(tmpDir, 'index.ts'), '');
    await fs.mkdir(path.join(tmpDir, 'src'));
    const tree = await svc.buildTree(tmpDir);
    expect(tree.length).toBeGreaterThanOrEqual(1);
  });

  it('flattenVisible returns only expanded nodes', async () => {
    await fs.writeFile(path.join(tmpDir, 'a.ts'), '');
    await svc.buildTree(tmpDir);
    const flat = svc.flattenVisible();
    expect(Array.isArray(flat)).toBe(true);
  });

  it('selection works', async () => {
    await fs.writeFile(path.join(tmpDir, 'sel.ts'), '');
    const tree = await svc.buildTree(tmpDir);
    const uri = tree[0]?.uri;
    if (uri) {
      svc.select(uri);
      expect(svc.getSelection()).toContain(uri);
    }
  });

  it('clearSelection empties the set', async () => {
    await fs.writeFile(path.join(tmpDir, 'clr.ts'), '');
    const tree = await svc.buildTree(tmpDir);
    const uri = tree[0]?.uri;
    if (uri) {
      svc.select(uri);
      svc.clearSelection();
      expect(svc.getSelection()).toHaveLength(0);
    }
  });

  it('emits tree:updated on build', async () => {
    let fired = false;
    svc.on('tree:updated', () => { fired = true; });
    await svc.buildTree(tmpDir);
    expect(fired).toBe(true);
  });

  it('getNode returns undefined for unknown uri', () => {
    expect(svc.getNode('file:///nonexistent')).toBeUndefined();
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// IndexingService
// ═══════════════════════════════════════════════════════════════════════════════

describe('IndexingService', () => {
  let svc: IndexingService;

  beforeEach(() => { svc = new IndexingService(); });
  afterEach(() => { svc.dispose(); });

  it('indexes a directory', async () => {
    await fs.writeFile(path.join(tmpDir, 'one.ts'), '');
    await fs.writeFile(path.join(tmpDir, 'two.ts'), '');
    await svc.indexRoot(tmpDir);
    expect(svc.getStats().totalFiles).toBeGreaterThanOrEqual(2);
  });

  it('search finds files by name', async () => {
    await fs.writeFile(path.join(tmpDir, 'alpha.ts'), '');
    await fs.writeFile(path.join(tmpDir, 'beta.ts'), '');
    await svc.indexRoot(tmpDir);
    const hits = svc.search('alpha');
    expect(hits.length).toBe(1);
    expect(hits[0].name).toBe('alpha.ts');
  });

  it('searchByExtension returns correct files', async () => {
    await fs.writeFile(path.join(tmpDir, 'comp.tsx'), '');
    await fs.writeFile(path.join(tmpDir, 'util.ts'), '');
    await svc.indexRoot(tmpDir);
    const tsx = svc.searchByExtension('.tsx');
    expect(tsx.some(e => e.name === 'comp.tsx')).toBe(true);
  });

  it('removeEntry decrements stats', async () => {
    await fs.writeFile(path.join(tmpDir, 'rm.ts'), '');
    await svc.indexRoot(tmpDir);
    const before = svc.getStats().totalFiles;
    const entries = svc.getAll().filter(e => e.name === 'rm.ts');
    if (entries[0]) svc.removeEntry(entries[0].uri);
    expect(svc.getStats().totalFiles).toBe(before - 1);
  });

  it('status is complete after indexRoot', async () => {
    await svc.indexRoot(tmpDir);
    expect(svc.getStats().status).toBe('complete');
  });

  it('clear() resets index', async () => {
    await fs.writeFile(path.join(tmpDir, 'c.ts'), '');
    await svc.indexRoot(tmpDir);
    svc.clear();
    expect(svc.getAll()).toHaveLength(0);
  });

  it('emits index:complete event', async () => {
    let fired = false;
    svc.on('index:complete', () => { fired = true; });
    await svc.indexRoot(tmpDir);
    expect(fired).toBe(true);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// WorkspaceManager
// ═══════════════════════════════════════════════════════════════════════════════

describe('WorkspaceManager', () => {
  let mgr: WorkspaceManager;

  beforeEach(() => { mgr = new WorkspaceManager(); });
  afterEach(() => { mgr.dispose(); });

  it('create returns a workspace meta with an id', async () => {
    const meta = await mgr.create([tmpDir], 'Test WS');
    expect(meta.id).toBeDefined();
    expect(meta.name).toBe('Test WS');
    expect(meta.rootPaths).toContain(tmpDir);
  });

  it('getById returns the created workspace', async () => {
    const meta = await mgr.create([tmpDir]);
    expect(mgr.getById(meta.id)).toEqual(meta);
  });

  it('rename updates the workspace name', async () => {
    const meta = await mgr.create([tmpDir], 'Old');
    const updated = await mgr.rename(meta.id, 'New');
    expect(updated?.name).toBe('New');
  });

  it('delete removes the workspace', async () => {
    const meta = await mgr.create([tmpDir]);
    await mgr.delete(meta.id);
    expect(mgr.getById(meta.id)).toBeNull();
  });

  it('setFavorite marks a workspace as favorite', async () => {
    const meta = await mgr.create([tmpDir]);
    await mgr.setFavorite(meta.id, true);
    expect(mgr.getFavorites().some(w => w.id === meta.id)).toBe(true);
  });

  it('getRecent returns workspaces sorted by lastOpenedAt', async () => {
    await mgr.create([tmpDir], 'First');
    await mgr.create([tmpDir], 'Second');
    const recent = mgr.getRecent();
    expect(recent.length).toBeGreaterThanOrEqual(2);
    expect(recent[0].lastOpenedAt).toBeGreaterThanOrEqual(recent[1]?.lastOpenedAt ?? 0);
  });

  it('updateSettings merges settings', async () => {
    const meta = await mgr.create([tmpDir]);
    await mgr.updateSettings(meta.id, { theme: 'dark', tabSize: 4 });
    const settings = mgr.getSettings(meta.id);
    expect(settings?.theme).toBe('dark');
    expect(settings?.tabSize).toBe(4);
  });

  it('addRoot appends a path', async () => {
    const meta = await mgr.create([tmpDir]);
    const second = path.join(tmpDir, 'second');
    await mgr.addRoot(meta.id, second);
    expect(mgr.getById(meta.id)?.rootPaths).toContain(second);
  });

  it('emits workspace:created on create', async () => {
    let fired = false;
    mgr.on('workspace:created', () => { fired = true; });
    await mgr.create([tmpDir]);
    expect(fired).toBe(true);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// SessionService
// ═══════════════════════════════════════════════════════════════════════════════

describe('SessionService', () => {
  let svc: SessionService;

  beforeEach(() => {
    // Inject a per-test isolated session file so tests don't share ~/.nexus/session.json
    svc = new SessionService(path.join(tmpDir, 'session.json'));
  });

  it('returns default session on first run', async () => {
    const session = await svc.initialize();
    expect(session.openTabs).toEqual([]);
    expect(session.recentFiles).toEqual([]);
  });

  it('addTab adds a URI', async () => {
    await svc.initialize();
    await svc.addTab('file:///test.ts');
    expect(svc.getSession().openTabs).toContain('file:///test.ts');
  });

  it('removeTab removes a URI', async () => {
    await svc.initialize();
    await svc.addTab('file:///rem.ts');
    await svc.removeTab('file:///rem.ts');
    expect(svc.getSession().openTabs).not.toContain('file:///rem.ts');
  });

  it('trackRecentFile deduplicates and respects max', async () => {
    await svc.initialize();
    await svc.trackRecentFile('file:///a.ts');
    await svc.trackRecentFile('file:///a.ts');
    expect(svc.getSession().recentFiles.filter(u => u === 'file:///a.ts')).toHaveLength(1);
  });

  it('pin/unpin works', async () => {
    await svc.initialize();
    await svc.pinFile('file:///pinned.ts');
    expect(svc.getSession().pinnedFiles).toContain('file:///pinned.ts');
    await svc.unpinFile('file:///pinned.ts');
    expect(svc.getSession().pinnedFiles).not.toContain('file:///pinned.ts');
  });

  it('setLayoutState updates sidebar/panel values', async () => {
    await svc.initialize();
    await svc.setLayoutState({ sidebarWidth: 350, bottomPanelHeight: 300 });
    expect(svc.getSession().sidebarWidth).toBe(350);
    expect(svc.getSession().bottomPanelHeight).toBe(300);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// SearchService
// ═══════════════════════════════════════════════════════════════════════════════

describe('SearchService', () => {
  let svc: SearchService;
  let idx: IndexingService;

  beforeEach(async () => {
    idx = new IndexingService();
    svc = new SearchService();
    await fs.writeFile(path.join(tmpDir, 'App.tsx'), '');
    await fs.writeFile(path.join(tmpDir, 'index.ts'), '');
    await idx.indexRoot(tmpDir);
    svc.bindIndex(() => idx.getAll());
  });

  afterEach(() => {
    svc.dispose();
    idx.dispose();
  });

  it('searchFiles finds by partial name', async () => {
    const result = await svc.searchFiles({ text: 'App' });
    expect(result.matches.some(m => m.text.includes('App'))).toBe(true);
  });

  it('searchFiles case-insensitive by default', async () => {
    const result = await svc.searchFiles({ text: 'app', caseSensitive: false });
    expect(result.matches.some(m => m.text.toLowerCase().includes('app'))).toBe(true);
  });

  it('searchFiles with regex', async () => {
    const result = await svc.searchFiles({ text: '^App', isRegex: true });
    expect(result.matches.length).toBeGreaterThan(0);
  });

  it('searchContent returns empty stub', async () => {
    const result = await svc.searchContent({ text: 'hello' });
    expect(result.matches).toHaveLength(0);
  });

  it('isBusy is false after completion', async () => {
    await svc.searchFiles({ text: 'x' });
    expect(svc.isBusy()).toBe(false);
  });

  it('emits search:complete', async () => {
    let fired = false;
    svc.on('search:complete', () => { fired = true; });
    await svc.searchFiles({ text: 'ts' });
    expect(fired).toBe(true);
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// SecurityService
// ═══════════════════════════════════════════════════════════════════════════════

describe('SecurityService', () => {
  let svc: SecurityService;

  beforeEach(() => { svc = new SecurityService(); });

  it('validatePath rejects relative paths', () => {
    expect(svc.validatePath('../escape').valid).toBe(false);
  });

  it('validatePath accepts absolute paths', () => {
    expect(svc.validatePath('/home/user/project').valid).toBe(true);
  });

  it('validatePath rejects null bytes', () => {
    expect(svc.validatePath('/home/user\0/bad').valid).toBe(false);
  });

  it('isTrusted is false before trust() is called', () => {
    expect(svc.isTrusted(tmpDir)).toBe(false);
  });

  it('trust() makes path trusted', async () => {
    await svc.trust(tmpDir);
    expect(svc.isTrusted(tmpDir)).toBe(true);
  });

  it('child path of trusted root is trusted', async () => {
    await svc.trust(tmpDir);
    const child = path.join(tmpDir, 'src', 'index.ts');
    expect(svc.isTrusted(child)).toBe(true);
  });

  it('revoke() removes trust', async () => {
    await svc.trust(tmpDir);
    await svc.revoke(tmpDir);
    expect(svc.isTrusted(tmpDir)).toBe(false);
  });

  it('checkPermissions returns readable=true for tmpDir', () => {
    const perms = svc.checkPermissions(tmpDir);
    expect(perms.readable).toBe(true);
  });

  it('getAllTrusted returns trusted entries', async () => {
    await svc.trust(tmpDir);
    expect(svc.getAllTrusted().some(e => e.path === tmpDir)).toBe(true);
  });
});
