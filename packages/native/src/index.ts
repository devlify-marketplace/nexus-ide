/**
 * @nexus/native — Native Performance Engine, Compiler Services & High-Performance Indexing
 *
 * Central package orchestrator exposing subsystems for workspaces, file indexing,
 * regex searches, C++ compiler managers, task queues, and telemetry.
 */

import { NativeWorkspaceService } from './services/native-workspace';
import { IndexingService } from './services/indexing';
import { SearchService } from './services/search';
import { CompilerService } from './services/compiler';
import { SchedulerService } from './services/scheduler';
import { CacheService } from './services/cache';
import { MemoryService } from './services/memory';
import { ProfilerService } from './services/profiler';
import { LoggingService } from './services/logging';
import { CrashRecoveryService } from './services/crash-recovery';

export * from './services/native-workspace';
export * from './services/indexing';
export * from './services/search';
export * from './services/compiler';
export * from './services/scheduler';
export * from './services/cache';
export * from './services/memory';
export * from './services/profiler';
export * from './services/logging';
export * from './services/crash-recovery';

export class NativeService {
  public readonly workspace: NativeWorkspaceService;
  public readonly indexing: IndexingService;
  public readonly search: SearchService;
  public readonly compiler: CompilerService;
  public readonly scheduler: SchedulerService;
  public readonly cache: CacheService;
  public readonly memory: MemoryService;
  public readonly profiler: ProfilerService;
  public readonly logging: LoggingService;
  public readonly crashRecovery: CrashRecoveryService;

  constructor(options: { logDir: string; workspaceDir: string }) {
    this.workspace = new NativeWorkspaceService();
    this.indexing = new IndexingService();
    this.search = new SearchService();
    this.compiler = new CompilerService();
    this.scheduler = new SchedulerService();
    this.cache = new CacheService();
    this.memory = new MemoryService();
    this.profiler = new ProfilerService();
    this.logging = new LoggingService(options.logDir);
    this.crashRecovery = new CrashRecoveryService(options.workspaceDir);
  }
}
