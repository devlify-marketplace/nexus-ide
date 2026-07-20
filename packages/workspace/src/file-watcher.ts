/**
 * @nexus/workspace — File Watcher Service
 *
 * Real-time file system monitoring using chokidar.
 * Detects: creates, deletes, renames, modifications, and external changes.
 * Debounces rapid events to avoid flooding the UI.
 * Gracefully stubs when chokidar is unavailable (CI / no deps).
 */

import { TypedEventEmitter, debounce } from '@nexus/shared';
import type { IDisposable } from '@nexus/shared';
import { Logger } from '@nexus/services';
import type { ILogger } from '@nexus/services';
import type { IFileWatchEvent, FileWatchEventType } from './types';

// ─── Events ───────────────────────────────────────────────────────────────────

type WatcherEvents = {
  'fs:add': IFileWatchEvent;
  'fs:addDir': IFileWatchEvent;
  'fs:change': IFileWatchEvent;
  'fs:unlink': IFileWatchEvent;
  'fs:unlinkDir': IFileWatchEvent;
  'fs:ready': undefined;
  'fs:error': Error;
};

// ─── File Watcher Service ────────────────────────────────────────────────────

export class FileWatcherService
  extends TypedEventEmitter<WatcherEvents>
  implements IDisposable
{
  private readonly _log: ILogger;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private _watcher: any | null = null;
  private readonly _watchedPaths: Set<string> = new Set();
  private readonly _debounceMs: number;
  private _isReady = false;

  constructor(debounceMs = 200) {
    super();
    this._log = Logger.create('FileWatcherService');
    this._debounceMs = debounceMs;
  }

  // ─── Watch ───────────────────────────────────────────────────────────────

  public async watch(absolutePaths: string | string[]): Promise<void> {
    const paths = Array.isArray(absolutePaths) ? absolutePaths : [absolutePaths];

    for (const p of paths) {
      this._watchedPaths.add(p);
    }

    // Lazy-require chokidar so the package compiles even if not installed
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let chokidar: any | null = null;
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      chokidar = require('chokidar');
    } catch {
      this._log.warn('chokidar not available — file watching disabled. Run: npm install chokidar');
      return;
    }

    if (this._watcher) {
      await this._watcher.add(paths);
      this._log.info('Added paths to existing watcher', { paths });
      return;
    }

    this._watcher = chokidar.watch(paths, {
      ignored: /(^|[/\\])\.git|(^|[/\\])node_modules|(^|[/\\])dist/,
      persistent: true,
      ignoreInitial: true,
      awaitWriteFinish: { stabilityThreshold: 150, pollInterval: 50 },
      depth: 99,
    });

    const emitEvent = debounce((...args: unknown[]) => {
      const [type, uri] = args as [FileWatchEventType, string];
      const event: IFileWatchEvent = { type, uri, timestamp: Date.now() };
      this.emit(`fs:${type}` as keyof WatcherEvents, event as never);
      this._log.debug(`fs:${type}`, { uri });
    }, this._debounceMs);

    this._watcher
      .on('add',       (p: string) => emitEvent('add', `file://${p}`))
      .on('addDir',    (p: string) => emitEvent('addDir', `file://${p}`))
      .on('change',    (p: string) => emitEvent('change', `file://${p}`))
      .on('unlink',    (p: string) => emitEvent('unlink', `file://${p}`))
      .on('unlinkDir', (p: string) => emitEvent('unlinkDir', `file://${p}`))
      .on('ready', () => {
        this._isReady = true;
        this.emit('fs:ready');
        this._log.info('File watcher ready', { paths: [...this._watchedPaths] });
      })
      .on('error', (err: Error) => {
        this._log.error('File watcher error', { err });
        this.emit('fs:error', err);
      });

    this._log.info('Started file watcher', { paths });
  }

  // ─── Unwatch ─────────────────────────────────────────────────────────────

  public async unwatch(absolutePath: string): Promise<void> {
    this._watchedPaths.delete(absolutePath);
    if (this._watcher) {
      await this._watcher.unwatch(absolutePath);
    }
  }

  // ─── Getters ─────────────────────────────────────────────────────────────

  public isReady(): boolean {
    return this._isReady;
  }

  public getWatchedPaths(): string[] {
    return [...this._watchedPaths];
  }

  // ─── Dispose ─────────────────────────────────────────────────────────────

  public async dispose(): Promise<void> {
    if (this._watcher) {
      await this._watcher.close();
      this._watcher = null;
    }
    this._watchedPaths.clear();
    this.removeAllListeners();
    this._log.info('FileWatcherService disposed');
  }
}
