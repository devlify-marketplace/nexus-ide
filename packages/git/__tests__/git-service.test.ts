import { GitService } from '../src/services/git-service';
import { RepositoryInfo, GitStatus, StatusFile, BranchInfo, CommitInfo } from '../src/models/git';

// Simple mock implementation of simple-git
jest.mock('simple-git', () => {
  const mockGit = {
    cwd: jest.fn().mockReturnThis(),
    init: jest.fn().mockResolvedValue(undefined),
    clone: jest.fn().mockResolvedValue(undefined),
    checkIsRepo: jest.fn().mockResolvedValue(true),
    status: jest.fn().mockResolvedValue({
      not_added: [],
      conflicted: [],
      created: [],
      deleted: [],
      modified: ['file1.ts'],
      renamed: [{ from: 'old.ts', to: 'new.ts' }],
      staged: [],
      files: [],
      ignored: []
    }),
    branch: jest.fn().mockResolvedValue({
      all: ['main', 'dev'],
      branches: {
        main: { name: 'main', current: true },
        dev: { name: 'dev', current: false }
      },
      detached: false,
      current: 'main'
    }),
    branchLocal: jest.fn().mockResolvedValue({ current: 'main' }),
    checkout: jest.fn().mockResolvedValue(undefined),
    checkoutLocalBranch: jest.fn().mockResolvedValue(undefined),
    add: jest.fn().mockResolvedValue(undefined),
    commit: jest.fn().mockResolvedValue(undefined),
    log: jest.fn().mockResolvedValue({
      all: [{
        hash: 'abc123',
        author_name: 'Tester',
        author_email: 'test@example.com',
        date: '2026-07-20T00:00:00Z',
        message: 'Initial commit'
      }],
      total: 1,
      latest: { hash: 'abc123' }
    }),
    diff: jest.fn().mockResolvedValue('diff output'),
    merge: jest.fn().mockResolvedValue(undefined),
    rebase: jest.fn().mockResolvedValue(undefined),
    stash: jest.fn().mockResolvedValue('stash@{0}: WIP on main'),
    addTag: jest.fn().mockResolvedValue(undefined),
    tag: jest.fn().mockResolvedValue(undefined),
    getRemotes: jest.fn().mockResolvedValue([
      { name: 'origin', refs: { fetch: 'https://github.com/user/repo.git', push: 'git@github.com:user/repo.git' } }
    ]),
    addRemote: jest.fn().mockResolvedValue(undefined),
    removeRemote: jest.fn().mockResolvedValue(undefined),
    fetch: jest.fn().mockResolvedValue(undefined),
    pull: jest.fn().mockResolvedValue(undefined),
    push: jest.fn().mockResolvedValue(undefined),
    revparse: jest.fn().mockResolvedValue('/path/to/repo')
  } as any;
  return { __esModule: true, default: () => mockGit };
});

describe('GitService core functionality', () => {
  let service: GitService;

  beforeEach(() => {
    service = new GitService();
  });

  test('init creates repository and returns info', async () => {
    const info = await service.init('/tmp/repo');
    expect(info.root).toBe('/path/to/repo');
    expect(info.currentBranch).toBe('main');
    expect(info.remotes).toEqual({
      origin: 'https://github.com/user/repo.git'
    });
  });

  test('clone works and returns info', async () => {
    const info = await service.clone('https://github.com/user/repo.git', '/tmp/clone');
    expect(info.root).toBe('/path/to/repo');
  });

  test('open validates repository', async () => {
    const info = await service.open('/tmp/open');
    expect(info.root).toBe('/path/to/repo');
  });

  test('getStatus maps file statuses', async () => {
    const status: GitStatus = await service.getStatus();
    const expected: StatusFile[] = [
      { path: 'file1.ts', status: 'modified' },
      { path: 'new.ts', status: 'renamed' }
    ];
    // only checking for presence of modified and renamed entries
    expect(status.files).toEqual(expect.arrayContaining(expected));
  });

  test('listBranches returns parsed branch info', async () => {
    const branches: BranchInfo[] = await service.listBranches();
    expect(branches).toContainEqual({ name: 'main', shortName: 'main', current: true });
    expect(branches).toContainEqual({ name: 'dev', shortName: 'dev', current: false });
  });

  test('commit returns latest hash', async () => {
    const hash = await service.commit('msg');
    expect(hash).toBe('abc123');
  });

  test('getLog returns commit array', async () => {
    const logs: CommitInfo[] = await service.getLog();
    expect(logs).toHaveLength(1);
    expect(logs[0].message).toBe('Initial commit');
  });
});
