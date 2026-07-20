/**
 * @nexus/workspace — Workspace Service Tests
 */

import * as os from 'os';
import * as path from 'path';
import { WorkspaceService } from '../packages/workspace/src/workspace-service';

beforeAll(() => {
  jest.spyOn(console, 'log').mockImplementation(() => undefined);
  jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  jest.spyOn(console, 'error').mockImplementation(() => undefined);
});
afterAll(() => jest.restoreAllMocks());

describe('WorkspaceService', () => {
  let ws: WorkspaceService;

  beforeEach(() => { ws = new WorkspaceService(); });
  afterEach(() => { ws.dispose(); });

  it('starts with no open folders', () => {
    expect(ws.getState().folders).toHaveLength(0);
    expect(ws.getActiveFolder()).toBeUndefined();
  });

  it('openFolder() adds a folder and returns it', () => {
    const folder = ws.openFolder('/home/user/project');
    expect(folder.path).toBe('/home/user/project');
    expect(folder.uri).toBe('file:///home/user/project');
    expect(ws.getState().folders).toHaveLength(1);
  });

  it('openFolder() infers name from basename', () => {
    const folder = ws.openFolder('/home/user/nexus-ide');
    expect(folder.name).toBe('nexus-ide');
  });

  it('openFolder() uses provided name when given', () => {
    const folder = ws.openFolder('/some/path', 'My Project');
    expect(folder.name).toBe('My Project');
  });

  it('openFolder() makes the first folder the active folder', () => {
    ws.openFolder('/home/user/project');
    expect(ws.getActiveFolder()).toBeDefined();
  });

  it('openFolder() emits folder:opened', () => {
    let openedPath = '';
    ws.on('folder:opened', (f) => { openedPath = f.path; });
    ws.openFolder('/home/user/project');
    expect(openedPath).toBe('/home/user/project');
  });

  it('openFolder() is idempotent for the same path', () => {
    const a = ws.openFolder('/home/user/project');
    const b = ws.openFolder('/home/user/project'); // duplicate
    expect(a.uri).toBe(b.uri);
    expect(ws.getState().folders).toHaveLength(1);
  });

  it('closeFolder() removes the folder', () => {
    ws.openFolder('/home/user/project');
    ws.closeFolder('/home/user/project');
    expect(ws.getState().folders).toHaveLength(0);
  });

  it('closeFolder() emits folder:closed', () => {
    let closedPath = '';
    ws.on('folder:closed', (p) => { closedPath = p; });
    ws.openFolder('/home/user/project');
    ws.closeFolder('/home/user/project');
    expect(closedPath).toBe('/home/user/project');
  });

  it('closeFolder() clears active folder when it is the active one', () => {
    ws.openFolder('/home/user/project');
    ws.closeFolder('/home/user/project');
    expect(ws.getActiveFolder()).toBeUndefined();
  });

  it('trackRecentFile() adds to recent files', () => {
    ws.trackRecentFile('file:///src/a.ts');
    ws.trackRecentFile('file:///src/b.ts');
    expect(ws.getState().recentFiles).toContain('file:///src/a.ts');
    expect(ws.getState().recentFiles).toContain('file:///src/b.ts');
  });

  it('trackRecentFile() keeps most recent at the front', () => {
    ws.trackRecentFile('file:///old.ts');
    ws.trackRecentFile('file:///new.ts');
    expect(ws.getState().recentFiles[0]).toBe('file:///new.ts');
  });

  it('trackRecentFile() deduplicates (moves existing to front)', () => {
    ws.trackRecentFile('file:///a.ts');
    ws.trackRecentFile('file:///b.ts');
    ws.trackRecentFile('file:///a.ts'); // re-track
    const recent = ws.getState().recentFiles;
    expect(recent[0]).toBe('file:///a.ts');
    expect(recent.filter((u) => u === 'file:///a.ts')).toHaveLength(1);
  });

  it('trackRecentFile() respects maxRecent limit', () => {
    for (let i = 0; i < 10; i++) {
      ws.trackRecentFile(`file:///file${i}.ts`);
    }
    expect(ws.getState().recentFiles).toHaveLength(
      Math.min(10, ws.getState().recentFiles.length)
    );
    // Enforce cap
    ws.trackRecentFile('file:///overflow.ts', 5);
    expect(ws.getState().recentFiles).toHaveLength(5);
  });

  it('listDirectory() returns an array', async () => {
    const entries = await ws.listDirectory(os.tmpdir());
    expect(Array.isArray(entries)).toBe(true);
  });

  it('readFile() resolves to string for existing file', async () => {
    const tmp = path.join(os.tmpdir(), `nexus-test-${Date.now()}.txt`);
    await require('fs').promises.writeFile(tmp, 'hello');
    const content = await ws.readFile(tmp);
    expect(typeof content).toBe('string');
    await require('fs').promises.unlink(tmp);
  });

  it('writeFile() resolves without error', async () => {
    const tmp = path.join(os.tmpdir(), `nexus-test-write-${Date.now()}.txt`);
    await expect(ws.writeFile(tmp, 'content')).resolves.toBeUndefined();
    await require('fs').promises.unlink(tmp);
  });
});
