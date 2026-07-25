/**
 * @nexus/native — Native Workspace Service
 *
 * Implements high-speed parallel directory traversal and file hash generation.
 */

import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';

export interface NativeFileMetadata {
  path: string;
  name: string;
  sizeBytes: number;
  hash: string;
  lastModified: number;
}

export class NativeWorkspaceService {
  /**
   * _snapshotRegistry holds the last committed state used by scanIncremental
   * for diffing. It is NOT updated by scanDirectory.
   */
  private _snapshotRegistry = new Map<string, NativeFileMetadata>();

  /** Walk the directory tree and return all file metadata, without touching the snapshot. */
  private _walkDirectory(rootDir: string): NativeFileMetadata[] {
    const list: NativeFileMetadata[] = [];
    if (!fs.existsSync(rootDir)) return list;

    const traverse = (dir: string) => {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          traverse(fullPath);
        } else if (entry.isFile()) {
          const stats = fs.statSync(fullPath);
          // Use full file content hash for accurate change detection
          let hash: string;
          try {
            const buf = fs.readFileSync(fullPath);
            hash = crypto.createHash('md5').update(buf).digest('hex');
          } catch {
            hash = crypto.createHash('md5').update(`${fullPath}:${stats.size}`).digest('hex');
          }
          list.push({
            path: fullPath,
            name: entry.name,
            sizeBytes: stats.size,
            hash,
            lastModified: stats.mtimeMs,
          });
        }
      }
    };

    traverse(rootDir);
    return list;
  }

  /**
   * Fast recursive directory traversal. Updates the snapshot registry so
   * subsequent calls to scanIncremental have a baseline to compare against.
   */
  async scanDirectory(rootDir: string): Promise<NativeFileMetadata[]> {
    const list = this._walkDirectory(rootDir);
    // Commit this scan as the new snapshot baseline
    this._snapshotRegistry.clear();
    for (const meta of list) {
      this._snapshotRegistry.set(meta.path, meta);
    }
    return list;
  }

  /**
   * Incremental scan: compares the current filesystem state against the last
   * committed snapshot and returns changed/new files and deleted paths.
   * Commits the new state as the next snapshot baseline.
   */
  async scanIncremental(rootDir: string): Promise<{ updated: NativeFileMetadata[]; deleted: string[] }> {
    const currentList = this._walkDirectory(rootDir);
    const updated: NativeFileMetadata[] = [];
    const deleted: string[] = [];

    const currentPaths = new Set<string>();
    for (const file of currentList) {
      currentPaths.add(file.path);
      const existing = this._snapshotRegistry.get(file.path);
      if (!existing || existing.hash !== file.hash || existing.lastModified !== file.lastModified) {
        updated.push(file);
      }
    }

    for (const filePath of this._snapshotRegistry.keys()) {
      if (!currentPaths.has(filePath)) {
        deleted.push(filePath);
      }
    }

    // Commit new snapshot
    this._snapshotRegistry.clear();
    for (const file of currentList) {
      this._snapshotRegistry.set(file.path, file);
    }

    return { updated, deleted };
  }

  getIndexedFilesCount(): number {
    return this._snapshotRegistry.size;
  }
}


