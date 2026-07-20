/**
 * @nexus/workspace — Background Indexing Service
 *
 * Walks the workspace file tree in the background and builds a
 * searchable, in-memory index of all files and their metadata.
 * Designed for large projects (100k+ files) using async iteration
 * with cooperative yielding to avoid blocking the event loop.
 */

import * as fs from 'fs/promises';
import * as path from 'path';
import * as fsSync from 'fs';
import { TypedEventEmitter } from '@nexus/shared';
import type { IDisposable } from '@nexus/shared';
import { Logger } from '@nexus/services';
import type { ILogger } from '@nexus/services';
import type { IFileIndexEntry, IIndexStats, FileType } from './types';

// ─── Events ───────────────────────────────────────────────────────────────────

type IndexingEvents = {
  'index:started': string;
  'index:progress': IIndexStats;
  'index:complete': IIndexStats;
  'index:file:added': IFileIndexEntry;
  'index:file:removed': string;
  'index:error': Error;
};

// ─── Ignore Patterns ──────────────────────────────────────────────────────────

const DEFAULT_IGNORE = new Set([
  'node_modules', '.git', 'dist', 'build', '.next', '__pycache__',
  '.cache', 'coverage', '.turbo', '.nuxt', 'out', '.parcel-cache',
]);

// ─── Indexing Service ─────────────────────────────────────────────────────────

export class IndexingService
  extends TypedEventEmitter<IndexingEvents>
  implements IDisposable
{
  private readonly _log: ILogger;
  private _index: Map<string, IFileIndexEntry> = new Map();
  private _stats: IIndexStats = this._defaultStats();
  private _isIndexing = false;
  private _cancelRequested = false;

  constructor() {
    super();
    this._log = Logger.create('IndexingService');
  }

  // ─── Index Root ──────────────────────────────────────────────────────────

  public async indexRoot(rootPath: string): Promise<IIndexStats> {
    if (this._isIndexing) {
      this._log.warn('Indexing already in progress — cancelling previous run');
      this._cancelRequested = true;
      await this._wait(50);
    }

    this._cancelRequested = false;
    this._isIndexing = true;
    this._stats = { ...this._defaultStats(), status: 'indexing' };
    const startTime = Date.now();

    this._log.info('Indexing started', { rootPath });
    this.emit('index:started', rootPath);

    try {
      await this._walkDirectory(rootPath, rootPath, 0);
      this._stats.status = 'complete';
      this._stats.durationMs = Date.now() - startTime;
      this._stats.indexedAt = Date.now();
      this._stats.progress = 100;
      this._log.info('Indexing complete', {
        files: this._stats.totalFiles,
        dirs: this._stats.totalDirs,
        durationMs: this._stats.durationMs,
      });
      this.emit('index:complete', this._stats);
    } catch (err) {
      this._stats.status = 'error';
      const error = err instanceof Error ? err : new Error(String(err));
      this._log.error('Indexing failed', { err: error.message });
      this.emit('index:error', error);
    } finally {
      this._isIndexing = false;
    }

    return this._stats;
  }

  private async _walkDirectory(
    absolutePath: string,
    rootPath: string,
    depth: number
  ): Promise<void> {
    if (this._cancelRequested) return;

    let entries: fsSync.Dirent[];
    try {
      entries = await fs.readdir(absolutePath, { withFileTypes: true });
    } catch {
      return;
    }

    for (const entry of entries) {
      if (this._cancelRequested) return;
      if (DEFAULT_IGNORE.has(entry.name)) continue;

      const fullPath = path.join(absolutePath, entry.name);
      const uri = `file://${fullPath}`;

      try {
        const stats = await fs.stat(fullPath);
        const type: FileType = entry.isDirectory() ? 'directory' : entry.isSymbolicLink() ? 'symlink' : 'file';
        const relativePath = path.relative(rootPath, fullPath);

        const indexEntry: IFileIndexEntry = {
          uri,
          name: entry.name,
          extension: path.extname(entry.name).toLowerCase(),
          size: stats.size,
          mtime: stats.mtimeMs,
          ctime: stats.ctimeMs,
          type,
          relativePath,
          depth,
        };

        this._index.set(uri, indexEntry);
        this.emit('index:file:added', indexEntry);

        if (type === 'directory') {
          this._stats.totalDirs++;
          await this._walkDirectory(fullPath, rootPath, depth + 1);
        } else {
          this._stats.totalFiles++;
          this._stats.totalSize += stats.size;
        }

        // Cooperative yield every 200 files to keep UI responsive
        if ((this._stats.totalFiles + this._stats.totalDirs) % 200 === 0) {
          this.emit('index:progress', { ...this._stats });
          await this._wait(0);
        }
      } catch {
        // skip unreadable entries
      }
    }
  }

  // ─── Incremental Updates ─────────────────────────────────────────────────

  public addEntry(entry: IFileIndexEntry): void {
    this._index.set(entry.uri, entry);
    if (entry.type === 'directory') {
      this._stats.totalDirs++;
    } else {
      this._stats.totalFiles++;
      this._stats.totalSize += entry.size;
    }
    this.emit('index:file:added', entry);
  }

  public removeEntry(uri: string): void {
    const existing = this._index.get(uri);
    if (!existing) return;
    this._index.delete(uri);
    if (existing.type === 'directory') {
      this._stats.totalDirs = Math.max(0, this._stats.totalDirs - 1);
    } else {
      this._stats.totalFiles = Math.max(0, this._stats.totalFiles - 1);
      this._stats.totalSize = Math.max(0, this._stats.totalSize - existing.size);
    }
    this.emit('index:file:removed', uri);
  }

  // ─── Query ───────────────────────────────────────────────────────────────

  public search(query: string, maxResults = 100): IFileIndexEntry[] {
    const q = query.toLowerCase();
    const results: IFileIndexEntry[] = [];
    for (const entry of this._index.values()) {
      if (entry.name.toLowerCase().includes(q)) {
        results.push(entry);
        if (results.length >= maxResults) break;
      }
    }
    return results;
  }

  public searchByExtension(ext: string): IFileIndexEntry[] {
    const normalized = ext.startsWith('.') ? ext : `.${ext}`;
    return [...this._index.values()].filter(e => e.extension === normalized);
  }

  public getByUri(uri: string): IFileIndexEntry | undefined {
    return this._index.get(uri);
  }

  public getAll(): IFileIndexEntry[] {
    return [...this._index.values()];
  }

  public getStats(): IIndexStats {
    return { ...this._stats };
  }

  public isIndexing(): boolean {
    return this._isIndexing;
  }

  public clear(): void {
    this._index.clear();
    this._stats = this._defaultStats();
  }

  public cancel(): void {
    this._cancelRequested = true;
  }

  // ─── Helpers ─────────────────────────────────────────────────────────────

  private _defaultStats(): IIndexStats {
    return {
      totalFiles: 0,
      totalDirs: 0,
      totalSize: 0,
      indexedAt: 0,
      durationMs: 0,
      status: 'idle',
      progress: 0,
    };
  }

  private _wait(ms: number): Promise<void> {
    return new Promise(r => setTimeout(r, ms));
  }

  public dispose(): void {
    this._cancelRequested = true;
    this._index.clear();
    this.removeAllListeners();
  }
}
