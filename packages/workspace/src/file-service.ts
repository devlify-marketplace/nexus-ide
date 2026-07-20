/**
 * @nexus/workspace — File Service
 *
 * Handles all file CRUD operations using Node.js fs/promises.
 * All paths are absolute. All operations are async and error-safe.
 */

import * as fs from 'fs/promises';
import * as fsSync from 'fs';
import * as path from 'path';
import * as os from 'os';
import { TypedEventEmitter, generateId } from '@nexus/shared';
import type { IDisposable } from '@nexus/shared';
import { Logger } from '@nexus/services';
import type { ILogger } from '@nexus/services';
import type { IFileStat, IFileEntry, IFileOperation, FileType } from './types';

// ─── Events ───────────────────────────────────────────────────────────────────

type FileServiceEvents = {
  'file:created': string;
  'file:deleted': string;
  'file:renamed': { oldUri: string; newUri: string };
  'file:moved': { oldUri: string; newUri: string };
  'file:copied': { sourceUri: string; targetUri: string };
  'file:error': { operation: string; uri: string; error: string };
};

// ─── File Service ─────────────────────────────────────────────────────────────

export class FileService
  extends TypedEventEmitter<FileServiceEvents>
  implements IDisposable
{
  private readonly _log: ILogger;
  private readonly _history: IFileOperation[] = [];
  private readonly _MAX_HISTORY = 100;
  private _showHidden = false;
  private _clipboard: { uris: string[]; mode: 'copy' | 'cut' } | null = null;

  constructor() {
    super();
    this._log = Logger.create('FileService');
  }

  // ─── Stat ────────────────────────────────────────────────────────────────

  public async stat(absolutePath: string): Promise<IFileStat> {
    const stats = await fs.stat(absolutePath);
    const name = path.basename(absolutePath);
    return {
      uri: this._toUri(absolutePath),
      name,
      type: this._typeFromStats(stats),
      size: stats.size,
      mtime: stats.mtimeMs,
      ctime: stats.ctimeMs,
      readonly: !this._isWritable(absolutePath),
      hidden: name.startsWith('.'),
      extension: path.extname(name).toLowerCase(),
    };
  }

  // ─── List Directory ───────────────────────────────────────────────────────

  public async listDirectory(absolutePath: string, depth = 1): Promise<IFileEntry[]> {
    try {
      const entries = await fs.readdir(absolutePath, { withFileTypes: true });
      const results: IFileEntry[] = [];

      for (const entry of entries) {
        const fullPath = path.join(absolutePath, entry.name);
        const hidden = entry.name.startsWith('.');

        if (hidden && !this._showHidden) continue;

        try {
          const stats = await fs.stat(fullPath);
          const type = entry.isDirectory() ? 'directory' : entry.isSymbolicLink() ? 'symlink' : 'file';

          const node: IFileEntry = {
            uri: this._toUri(fullPath),
            name: entry.name,
            type: type as FileType,
            size: stats.size,
            mtime: stats.mtimeMs,
            ctime: stats.ctimeMs,
            readonly: !this._isWritable(fullPath),
            hidden,
            extension: path.extname(entry.name).toLowerCase(),
            depth: 0,
            parentUri: this._toUri(absolutePath),
          };

          if (type === 'directory' && depth > 1) {
            node.children = await this.listDirectory(fullPath, depth - 1);
          }

          results.push(node);
        } catch {
          // skip unreadable entries
        }
      }

      // Sort: directories first, then alphabetical
      return results.sort((a, b) => {
        if (a.type === 'directory' && b.type !== 'directory') return -1;
        if (a.type !== 'directory' && b.type === 'directory') return 1;
        return a.name.localeCompare(b.name);
      });
    } catch (err) {
      this._log.error('listDirectory failed', { path: absolutePath, err });
      return [];
    }
  }

  // ─── Read ────────────────────────────────────────────────────────────────

  public async readFile(absolutePath: string): Promise<string> {
    try {
      return await fs.readFile(absolutePath, 'utf-8');
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      this._log.error('readFile failed', { path: absolutePath, msg });
      this.emit('file:error', { operation: 'read', uri: this._toUri(absolutePath), error: msg });
      throw err;
    }
  }

  // ─── Write ───────────────────────────────────────────────────────────────

  public async writeFile(absolutePath: string, content: string): Promise<void> {
    try {
      await fs.mkdir(path.dirname(absolutePath), { recursive: true });
      const existed = fsSync.existsSync(absolutePath);
      await fs.writeFile(absolutePath, content, 'utf-8');
      if (!existed) {
        this._addHistory({ type: 'create', sourceUri: this._toUri(absolutePath), timestamp: Date.now() });
        this.emit('file:created', this._toUri(absolutePath));
      }
      this._log.debug('writeFile', { path: absolutePath });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      this.emit('file:error', { operation: 'write', uri: this._toUri(absolutePath), error: msg });
      throw err;
    }
  }

  // ─── Create ──────────────────────────────────────────────────────────────

  public async createFile(absolutePath: string, initialContent = ''): Promise<void> {
    if (fsSync.existsSync(absolutePath)) {
      throw new Error(`File already exists: ${absolutePath}`);
    }
    await this.writeFile(absolutePath, initialContent);
  }

  public async createFolder(absolutePath: string): Promise<void> {
    try {
      await fs.mkdir(absolutePath, { recursive: true });
      this._addHistory({ type: 'create', sourceUri: this._toUri(absolutePath), timestamp: Date.now() });
      this.emit('file:created', this._toUri(absolutePath));
      this._log.info('createFolder', { path: absolutePath });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      this.emit('file:error', { operation: 'createFolder', uri: this._toUri(absolutePath), error: msg });
      throw err;
    }
  }

  // ─── Delete ──────────────────────────────────────────────────────────────

  public async delete(absolutePath: string, recursive = false): Promise<void> {
    try {
      const stats = await fs.stat(absolutePath);
      if (stats.isDirectory()) {
        await fs.rm(absolutePath, { recursive, force: true });
      } else {
        await fs.unlink(absolutePath);
      }
      this._addHistory({ type: 'delete', sourceUri: this._toUri(absolutePath), timestamp: Date.now() });
      this.emit('file:deleted', this._toUri(absolutePath));
      this._log.info('delete', { path: absolutePath });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      this.emit('file:error', { operation: 'delete', uri: this._toUri(absolutePath), error: msg });
      throw err;
    }
  }

  // ─── Rename ──────────────────────────────────────────────────────────────

  public async rename(absolutePath: string, newName: string): Promise<string> {
    const newPath = path.join(path.dirname(absolutePath), newName);
    try {
      await fs.rename(absolutePath, newPath);
      const oldUri = this._toUri(absolutePath);
      const newUri = this._toUri(newPath);
      this._addHistory({ type: 'rename', sourceUri: oldUri, targetUri: newUri, timestamp: Date.now() });
      this.emit('file:renamed', { oldUri, newUri });
      this._log.info('rename', { from: absolutePath, to: newPath });
      return newPath;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      this.emit('file:error', { operation: 'rename', uri: this._toUri(absolutePath), error: msg });
      throw err;
    }
  }

  // ─── Move ────────────────────────────────────────────────────────────────

  public async move(sourcePath: string, targetDir: string): Promise<string> {
    const targetPath = path.join(targetDir, path.basename(sourcePath));
    try {
      await fs.mkdir(targetDir, { recursive: true });
      await fs.rename(sourcePath, targetPath);
      const oldUri = this._toUri(sourcePath);
      const newUri = this._toUri(targetPath);
      this._addHistory({ type: 'move', sourceUri: oldUri, targetUri: newUri, timestamp: Date.now() });
      this.emit('file:moved', { oldUri, newUri });
      return targetPath;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      this.emit('file:error', { operation: 'move', uri: this._toUri(sourcePath), error: msg });
      throw err;
    }
  }

  // ─── Copy ────────────────────────────────────────────────────────────────

  public async copy(sourcePath: string, targetDir: string): Promise<string> {
    const targetPath = path.join(targetDir, path.basename(sourcePath));
    try {
      await fs.mkdir(targetDir, { recursive: true });
      const stats = await fs.stat(sourcePath);
      if (stats.isDirectory()) {
        await fs.cp(sourcePath, targetPath, { recursive: true });
      } else {
        await fs.copyFile(sourcePath, targetPath);
      }
      const sourceUri = this._toUri(sourcePath);
      const targetUri = this._toUri(targetPath);
      this._addHistory({ type: 'copy', sourceUri, targetUri, timestamp: Date.now() });
      this.emit('file:copied', { sourceUri, targetUri });
      return targetPath;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      this.emit('file:error', { operation: 'copy', uri: this._toUri(sourcePath), error: msg });
      throw err;
    }
  }

  // ─── Duplicate ───────────────────────────────────────────────────────────

  public async duplicate(absolutePath: string): Promise<string> {
    const dir = path.dirname(absolutePath);
    const ext = path.extname(absolutePath);
    const base = path.basename(absolutePath, ext);
    const copyName = `${base}_copy${ext}`;
    return this.copy(absolutePath, dir === '.' ? path.dirname(absolutePath) : dir);
  }

  // ─── Clipboard ───────────────────────────────────────────────────────────

  public cut(uris: string[]): void {
    this._clipboard = { uris, mode: 'cut' };
  }

  public copyToClipboard(uris: string[]): void {
    this._clipboard = { uris, mode: 'copy' };
  }

  public async paste(targetDir: string): Promise<void> {
    if (!this._clipboard) return;
    const { uris, mode } = this._clipboard;
    for (const uri of uris) {
      const srcPath = this._toAbsPath(uri);
      if (mode === 'copy') {
        await this.copy(srcPath, targetDir);
      } else {
        await this.move(srcPath, targetDir);
      }
    }
    if (mode === 'cut') this._clipboard = null;
  }

  // ─── Hidden Files ─────────────────────────────────────────────────────────

  public setShowHidden(show: boolean): void {
    this._showHidden = show;
  }

  public getShowHidden(): boolean {
    return this._showHidden;
  }

  // ─── File Permissions ─────────────────────────────────────────────────────

  public async getPermissions(absolutePath: string): Promise<string> {
    try {
      const stats = await fs.stat(absolutePath);
      const mode = stats.mode;
      const perms = [
        mode & 0o400 ? 'r' : '-',
        mode & 0o200 ? 'w' : '-',
        mode & 0o100 ? 'x' : '-',
        mode & 0o040 ? 'r' : '-',
        mode & 0o020 ? 'w' : '-',
        mode & 0o010 ? 'x' : '-',
        mode & 0o004 ? 'r' : '-',
        mode & 0o002 ? 'w' : '-',
        mode & 0o001 ? 'x' : '-',
      ].join('');
      return perms;
    } catch {
      return '---------';
    }
  }

  // ─── History ─────────────────────────────────────────────────────────────

  public getHistory(): ReadonlyArray<IFileOperation> {
    return this._history;
  }

  // ─── Helpers ─────────────────────────────────────────────────────────────

  public uriToPath(uri: string): string {
    return this._toAbsPath(uri);
  }

  public pathToUri(absolutePath: string): string {
    return this._toUri(absolutePath);
  }

  private _toUri(absolutePath: string): string {
    return `file://${absolutePath.replace(/\\/g, '/')}`;
  }

  private _toAbsPath(uri: string): string {
    return uri.replace(/^file:\/\//, '');
  }

  private _typeFromStats(stats: fsSync.Stats): FileType {
    if (stats.isDirectory()) return 'directory';
    if (stats.isSymbolicLink()) return 'symlink';
    if (stats.isFile()) return 'file';
    return 'unknown';
  }

  private _isWritable(absolutePath: string): boolean {
    try {
      fsSync.accessSync(absolutePath, fsSync.constants.W_OK);
      return true;
    } catch {
      return false;
    }
  }

  private _addHistory(op: IFileOperation): void {
    this._history.unshift(op);
    if (this._history.length > this._MAX_HISTORY) {
      this._history.pop();
    }
  }

  public dispose(): void {
    this.removeAllListeners();
  }
}
