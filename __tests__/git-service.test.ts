/**
 * @nexus/git — Git Service Tests
 */

import { GitService } from '../packages/git/src/git-service';

beforeAll(() => {
  jest.spyOn(console, 'log').mockImplementation(() => undefined);
  jest.spyOn(console, 'warn').mockImplementation(() => undefined);
  jest.spyOn(console, 'error').mockImplementation(() => undefined);
});
afterAll(() => jest.restoreAllMocks());

describe('GitService', () => {
  let git: GitService;

  beforeEach(() => { git = new GitService(); });
  afterEach(() => { git.dispose(); });

  it('starts uninitialized', () => {
    expect(git.isInitialized).toBe(false);
    expect(git.getState()).toBeNull();
  });

  it('initialize() sets up state for a repo path', async () => {
    await git.initialize('/home/user/project');
    expect(git.isInitialized).toBe(true);
  });

  it('initialize() sets branch to main (stub)', async () => {
    await git.initialize('/home/user/project');
    expect(git.getState()?.branch).toBe('main');
  });

  it('initialize() emits status:changed', async () => {
    let fired = false;
    git.on('status:changed', () => { fired = true; });
    await git.initialize('/home/user/project');
    expect(fired).toBe(true);
  });

  it('initialize() sets aheadCount and behindCount to 0 (stub)', async () => {
    await git.initialize('/path');
    const state = git.getState()!;
    expect(state.aheadCount).toBe(0);
    expect(state.behindCount).toBe(0);
  });

  it('initialize() sets changes to empty array (stub)', async () => {
    await git.initialize('/path');
    expect(git.getState()?.changes).toEqual([]);
  });

  it('initialize() sets isRebasing and isMerging to false (stub)', async () => {
    await git.initialize('/path');
    const s = git.getState()!;
    expect(s.isRebasing).toBe(false);
    expect(s.isMerging).toBe(false);
    expect(s.hasConflicts).toBe(false);
  });

  it('refresh() does not throw (stub)', async () => {
    await git.initialize('/path');
    await expect(git.refresh()).resolves.toBeUndefined();
  });

  it('stage() does not throw (stub)', async () => {
    await git.initialize('/path');
    await expect(git.stage(['file.ts'])).resolves.toBeUndefined();
  });

  it('commit() does not throw (stub)', async () => {
    await git.initialize('/path');
    await expect(git.commit('feat: initial')).resolves.toBeUndefined();
  });

  it('pull() does not throw (stub)', async () => {
    await git.initialize('/path');
    await expect(git.pull()).resolves.toBeUndefined();
  });

  it('push() does not throw (stub)', async () => {
    await git.initialize('/path');
    await expect(git.push()).resolves.toBeUndefined();
  });

  it('getState() returns null before initialize()', () => {
    expect(git.getState()).toBeNull();
  });

  it('getState() returns a frozen-safe snapshot', async () => {
    await git.initialize('/path');
    const state = git.getState();
    expect(state).not.toBeNull();
    expect(state!.rootPath).toBe('/path');
  });
});
