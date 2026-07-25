/**
 * @nexus/native — Phase 14 Integration & Performance Tests
 *
 * Verifies high-speed indexers, watchers, regex/literal search engines,
 * C++ compilers, memory managers, and crash recovery services.
 */

import * as fs from 'fs';
import * as path from 'path';
import { NativeService, TaskPriority } from '../packages/native/src';

describe('Phase 14: Native Performance Engine & Compiler Services', () => {
  const logDir = path.join(__dirname, 'tmp-logs');
  const workspaceDir = path.join(__dirname, 'tmp-workspace');
  let service: NativeService;

  beforeAll(() => {
    if (!fs.existsSync(logDir)) fs.mkdirSync(logDir, { recursive: true });
    if (!fs.existsSync(workspaceDir)) fs.mkdirSync(workspaceDir, { recursive: true });
    service = new NativeService({ logDir, workspaceDir });
  });

  afterAll(() => {
    // Clean up temporary workspaces
    if (fs.existsSync(logDir)) fs.rmSync(logDir, { recursive: true, force: true });
    if (fs.existsSync(workspaceDir)) fs.rmSync(workspaceDir, { recursive: true, force: true });
  });

  describe('Native Workspace & Incremental Indexing', () => {
    it('should recursively scan directory and calculate hashes', async () => {
      // Create some test files
      fs.writeFileSync(path.join(workspaceDir, 'file1.cpp'), 'class Controller { fn init() {} }');
      fs.writeFileSync(path.join(workspaceDir, 'file2.cpp'), 'class View { fn render() {} }');

      const files = await service.workspace.scanDirectory(workspaceDir);
      expect(files.length).toBeGreaterThanOrEqual(2);
      
      const file1 = files.find(f => f.name === 'file1.cpp');
      expect(file1).toBeDefined();
      expect(file1?.hash).toBeDefined();
    });

    it('should perform incremental scanning and identify modifications/deletions', async () => {
      // Modify file1
      fs.writeFileSync(path.join(workspaceDir, 'file1.cpp'), 'class Controller { fn init() {} fn start() {} }');
      // Add file3
      fs.writeFileSync(path.join(workspaceDir, 'file3.cpp'), 'class Model {}');

      const { updated, deleted } = await service.workspace.scanIncremental(workspaceDir);
      expect(updated.length).toBeGreaterThanOrEqual(1);
      expect(deleted.length).toBe(0);

      // Delete file2
      fs.unlinkSync(path.join(workspaceDir, 'file2.cpp'));
      const delta = await service.workspace.scanIncremental(workspaceDir);
      expect(delta.deleted.length).toBeGreaterThanOrEqual(1);
    });

    it('should parse symbols and extract classes/functions', async () => {
      const content = `
        class SystemManager {
          fn startup() {}
        }
        // This is a test comment
        import * from "core";
      `;
      const filePath = path.join(workspaceDir, 'file1.cpp');
      fs.writeFileSync(filePath, content);
      const symbols = await service.indexing.indexFile(filePath, content);

      expect(symbols.some(s => s.name === 'SystemManager' && s.kind === 'class')).toBe(true);
      expect(symbols.some(s => s.name === 'startup' && s.kind === 'function')).toBe(true);
      expect(symbols.some(s => s.kind === 'comment')).toBe(true);
      expect(symbols.some(s => s.kind === 'dependency')).toBe(true);
    });
  });

  describe('Native Search Engine', () => {
    it('should perform high-speed regex matches', async () => {
      const filePaths = [path.join(workspaceDir, 'file1.cpp'), path.join(workspaceDir, 'file3.cpp')];
      
      const matches = await service.search.searchRegex('class [A-Za-z]+', filePaths);
      expect(matches.length).toBeGreaterThanOrEqual(2);
      expect(matches.some(m => m.lineContent.includes('SystemManager'))).toBe(true);
      expect(matches.some(m => m.lineContent.includes('Model'))).toBe(true);
    });

    it('should execute fast literal matching', async () => {
      const filePaths = [path.join(workspaceDir, 'file1.cpp')];
      
      const matches = await service.search.searchLiteral('startup', filePaths);
      expect(matches.length).toBe(1);
      expect(matches[0].lineContent).toContain('fn startup()');
    });
  });

  describe('Compiler Services', () => {
    it('should validate compilation commands and diagnostic responses', async () => {
      const successRes = await service.compiler.compileProject('g++ -O3 src/main.cpp -o app');
      expect(successRes.success).toBe(true);
      expect(successRes.stdout).toContain('Build completed successfully.');

      const failRes = await service.compiler.compileProject('g++ error src/main.cpp');
      expect(failRes.success).toBe(false);
      expect(failRes.stderr).toContain('error:');
    });

    it('should parse diagnostics static analysis lists', async () => {
      const diagnostics = await service.compiler.runDiagnostics('src/main.cpp', 'clang');
      expect(diagnostics.length).toBe(2);
      expect(diagnostics[0].severity).toBe('warning');
      expect(diagnostics[1].severity).toBe('error');
    });

    it('should generate build graph node hierarchies', async () => {
      const graph = await service.compiler.generateBuildGraph(workspaceDir);
      expect(graph['src/main.cpp']).toBeDefined();
      expect(graph['build/app.out']).toBeDefined();
      expect(graph['build/app.out'].dependencies).toContain('build/main.o');
    });
  });

  describe('Cache & Scheduling Engine', () => {
    it('should store and query caching nodes in categories', async () => {
      await service.cache.put('symbol:1', { name: 'Main' }, 'symbol');
      await service.cache.put('ast:1', { type: 'Program' }, 'ast');

      const cachedSymbol = await service.cache.get<{ name: string }>('symbol:1');
      expect(cachedSymbol?.name).toBe('Main');

      await service.cache.invalidateCategory('symbol');
      expect(await service.cache.get('symbol:1')).toBeUndefined();
      expect(await service.cache.get('ast:1')).toBeDefined();
    });

    it('should execute tasks based on priority weights', async () => {
      const executionOrder: string[] = [];

      service.scheduler.scheduleTask('t1', 'low', () => {
        executionOrder.push('low');
      });
      service.scheduler.scheduleTask('t2', 'critical', () => {
        executionOrder.push('critical');
      });
      service.scheduler.scheduleTask('t3', 'high', () => {
        executionOrder.push('high');
      });

      // Wait a tick for execution queue
      await new Promise(resolve => setTimeout(resolve, 50));
      expect(executionOrder[0]).toBe('critical');
      expect(executionOrder[1]).toBe('high');
      expect(executionOrder[2]).toBe('low');
    });
  });

  describe('Memory Management & Performance Profiler', () => {
    it('should fetch active memory stats and evict elements', () => {
      service.memory.incrementObjectCount();
      service.memory.incrementObjectCount();
      
      const stats = service.memory.getStats();
      expect(stats.activeObjects).toBe(2);

      service.memory.decrementObjectCount();
      expect(service.memory.getStats().activeObjects).toBe(1);
    });

    it('should track execution event latencies', async () => {
      service.profiler.recordLatency('plugin', 'git-watcher', 12.5);
      service.profiler.recordLatency('plugin', 'git-watcher', 17.5);

      const avg = service.profiler.getAverageLatency('plugin', 'git-watcher');
      expect(avg).toBe(15.0);
    });
  });

  describe('Crash Recovery & Logger', () => {
    it('should compile structured logs in target directory', () => {
      service.logging.log('info', 'Workspace', 'Indexing started');
      expect(fs.existsSync(service.logging.getLogFilePath())).toBe(true);

      const logs = fs.readFileSync(service.logging.getLogFilePath(), 'utf8');
      expect(logs).toContain('Workspace');
      expect(logs).toContain('Indexing started');
    });

    it('should persist recovery snapshots and track safe/unsafe states', () => {
      service.crashRecovery.saveSnapshot({
        workspaceId: 'ws-12',
        activeFiles: ['main.cpp'],
        openedBuffers: { 'main.cpp': 'int x = 12;' },
        timestamp: Date.now(),
      });

      const loaded = service.crashRecovery.loadSnapshot();
      expect(loaded?.workspaceId).toBe('ws-12');
      expect(loaded?.openedBuffers['main.cpp']).toBe('int x = 12;');

      expect(service.crashRecovery.checkCrashDetected()).toBe(false);
      service.crashRecovery.markUnsafeShutdown();
      expect(service.crashRecovery.checkCrashDetected()).toBe(true);
    });
  });
});
