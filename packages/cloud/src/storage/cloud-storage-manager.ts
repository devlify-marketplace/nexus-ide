/**
 * @nexus/cloud — Cloud Storage Manager
 *
 * Handles workspace backups, compression (zlib), client-side encryption (AES-GCM),
 * incremental snapshotting, and point-in-time restore actions.
 */

import * as fs from 'fs';
import * as path from 'path';
import * as zlib from 'zlib';
import * as crypto from 'crypto';
import { CloudLogger } from '../utils/logger';
import { CloudCrypto } from '../utils/crypto';
import { WorkspaceSnapshot } from '../models/workspace';

export class CloudStorageManager {
  private readonly _logger = new CloudLogger('CloudStorageManager');
  private readonly _snapshots = new Map<string, { files: Map<string, string>; checksum: string }>(); // snapshotId -> { fileRelativePath -> fileHash }
  private readonly _fileBlobStore = new Map<string, Buffer>(); // fileHash -> fileContent

  constructor(private readonly storagePath: string) {
    if (!fs.existsSync(storagePath)) {
      fs.mkdirSync(storagePath, { recursive: true });
    }
  }

  /** Compress, encrypt, and backup a local directory to a single backup file */
  async backupWorkspace(
    workspaceId: string,
    sourceDir: string,
    passphrase?: string
  ): Promise<string> {
    this._logger.info(`Backing up workspace ${workspaceId} from ${sourceDir}`);
    
    // 1. Gather all files and build a simple tar-like structure
    const archiveObj: Record<string, string> = {};
    const readFilesRecursive = (dir: string, base: string) => {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        const relPath = path.relative(base, fullPath);
        if (entry.isDirectory()) {
          readFilesRecursive(fullPath, base);
        } else if (entry.isFile()) {
          const content = fs.readFileSync(fullPath, 'utf-8');
          archiveObj[relPath] = content;
        }
      }
    };

    if (fs.existsSync(sourceDir)) {
      readFilesRecursive(sourceDir, sourceDir);
    }

    // 2. Convert to JSON buffer and compress (zlib)
    const jsonBuf = Buffer.from(JSON.stringify(archiveObj), 'utf-8');
    let data: Buffer = zlib.gzipSync(jsonBuf);

    // 3. Encrypt if passphrase is provided
    if (passphrase) {
      data = CloudCrypto.encrypt(data, passphrase);
    }

    // 4. Save to destination
    const backupFile = path.join(this.storagePath, `${workspaceId}_backup_${Date.now()}.zip`);
    fs.writeFileSync(backupFile, data);

    this._logger.info(`Backup written successfully to ${backupFile}`);
    return backupFile;
  }

  /** Decrypt, decompress, and restore a backup into a target directory */
  async restoreWorkspace(
    backupPath: string,
    targetDir: string,
    passphrase?: string
  ): Promise<void> {
    this._logger.info(`Restoring workspace backup from ${backupPath} to ${targetDir}`);
    
    if (!fs.existsSync(backupPath)) {
      throw new Error(`Backup file not found at ${backupPath}`);
    }

    let data: Buffer = fs.readFileSync(backupPath);

    // 1. Decrypt if encrypted
    if (passphrase) {
      data = CloudCrypto.decrypt(data, passphrase);
    }

    // 2. Decompress (zlib)
    const jsonBuf = zlib.gunzipSync(data);
    const archiveObj: Record<string, string> = JSON.parse(jsonBuf.toString('utf-8'));

    // 3. Write files to targetDir
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }

    for (const [relPath, content] of Object.entries(archiveObj)) {
      const fullPath = path.join(targetDir, relPath);
      const parentDir = path.dirname(fullPath);
      if (!fs.existsSync(parentDir)) {
        fs.mkdirSync(parentDir, { recursive: true });
      }
      fs.writeFileSync(fullPath, content, 'utf-8');
    }

    this._logger.info(`Restore completed to ${targetDir}`);
  }

  /** Create an incremental snapshot of workspace in-memory blobs */
  async createIncrementalSnapshot(
    workspaceId: string,
    files: Map<string, Buffer>
  ): Promise<WorkspaceSnapshot> {
    const snapshotId = `snap-${crypto.randomBytes(4).toString('hex')}`;
    const fileHashes = new Map<string, string>();
    let totalBytes = 0;

    for (const [filePath, content] of files.entries()) {
      const hash = CloudCrypto.sha256(content);
      fileHashes.set(filePath, hash);
      totalBytes += content.length;

      // Deduplication: Only store the blob if we haven't seen it
      if (!this._fileBlobStore.has(hash)) {
        this._fileBlobStore.set(hash, content);
      }
    }

    const stateRepr = Array.from(fileHashes.entries())
      .map(([k, v]) => `${k}:${v}`)
      .join('|');
    const checksum = CloudCrypto.sha256(stateRepr);

    this._snapshots.set(snapshotId, { files: fileHashes, checksum });
    this._logger.info(`Incremental snapshot ${snapshotId} created for workspace ${workspaceId}`);

    return {
      id: snapshotId,
      workspaceId,
      description: `Snapshot ${snapshotId} containing ${files.size} files.`,
      sizeBytes: totalBytes,
      checksum,
      createdAt: Date.now(),
    };
  }

  /** Restore a snapshot into file map */
  async restoreSnapshot(snapshotId: string): Promise<Map<string, Buffer>> {
    const record = this._snapshots.get(snapshotId);
    if (!record) {
      throw new Error(`Snapshot ${snapshotId} not found in store`);
    }

    const files = new Map<string, Buffer>();
    for (const [filePath, hash] of record.files.entries()) {
      const content = this._fileBlobStore.get(hash);
      if (content !== undefined) {
        files.set(filePath, content);
      } else {
        throw new Error(`Corrupt snapshot data: hash blob ${hash} missing`);
      }
    }

    return files;
  }
}
