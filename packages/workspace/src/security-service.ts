/**
 * @nexus/workspace — Security Service
 *
 * Workspace trust management and path validation.
 * Prevents execution of untrusted workspace scripts, validates
 * paths, detects symlink traversal, and enforces permissions.
 */

import * as fs from 'fs/promises';
import * as fsSync from 'fs';
import * as path from 'path';
import * as os from 'os';
import { Logger } from '@nexus/services';
import type { ILogger } from '@nexus/services';
import type { IWorkspaceTrust, TrustLevel } from './types';

// ─── Constants ────────────────────────────────────────────────────────────────

const NEXUS_DIR = path.join(os.homedir(), '.nexus');
const TRUST_FILE = path.join(NEXUS_DIR, 'trusted-workspaces.json');

// ─── Security Service ─────────────────────────────────────────────────────────

export class SecurityService {
  private readonly _log: ILogger;
  private _trustedPaths: Map<string, IWorkspaceTrust> = new Map();

  constructor() {
    this._log = Logger.create('SecurityService');
  }

  // ─── Lifecycle ───────────────────────────────────────────────────────────

  public async initialize(): Promise<void> {
    await this._load();
    this._log.info('SecurityService initialized', { trustedCount: this._trustedPaths.size });
  }

  // ─── Trust ───────────────────────────────────────────────────────────────

  public async trust(absolutePath: string): Promise<IWorkspaceTrust> {
    const normalized = path.normalize(absolutePath);
    const entry: IWorkspaceTrust = {
      path: normalized,
      trustLevel: 'trusted',
      grantedAt: Date.now(),
      grantedBy: os.userInfo().username,
    };
    this._trustedPaths.set(normalized, entry);
    await this._persist();
    this._log.info('Workspace trusted', { path: normalized });
    return entry;
  }

  public async revoke(absolutePath: string): Promise<void> {
    const normalized = path.normalize(absolutePath);
    this._trustedPaths.delete(normalized);
    await this._persist();
    this._log.info('Workspace trust revoked', { path: normalized });
  }

  public getTrustLevel(absolutePath: string): TrustLevel {
    const normalized = path.normalize(absolutePath);

    // Exact match
    if (this._trustedPaths.has(normalized)) {
      return this._trustedPaths.get(normalized)!.trustLevel;
    }

    // Parent directory is trusted → child is trusted
    for (const [trusted] of this._trustedPaths) {
      if (normalized.startsWith(trusted + path.sep) || normalized === trusted) {
        return 'trusted';
      }
    }

    // Home directory is always safe
    if (normalized.startsWith(os.homedir())) {
      return 'restricted'; // not fully trusted but not dangerous
    }

    return 'untrusted';
  }

  public isTrusted(absolutePath: string): boolean {
    return this.getTrustLevel(absolutePath) === 'trusted';
  }

  public getAllTrusted(): IWorkspaceTrust[] {
    return [...this._trustedPaths.values()];
  }

  // ─── Path Validation ─────────────────────────────────────────────────────

  public validatePath(absolutePath: string): { valid: boolean; reason?: string } {
    // Must be absolute
    if (!path.isAbsolute(absolutePath)) {
      return { valid: false, reason: 'Path must be absolute' };
    }

    // No null bytes
    if (absolutePath.includes('\0')) {
      return { valid: false, reason: 'Path contains null bytes' };
    }

    // No path traversal above root
    const normalized = path.normalize(absolutePath);
    if (normalized !== absolutePath && !normalized.startsWith('/')) {
      return { valid: false, reason: 'Path traversal detected' };
    }

    return { valid: true };
  }

  public async isSymlinkTraversal(absolutePath: string, rootPath: string): Promise<boolean> {
    try {
      const stats = await fs.lstat(absolutePath);
      if (!stats.isSymbolicLink()) return false;

      const realPath = await fs.realpath(absolutePath);
      // Symlink points outside root — potential traversal
      return !realPath.startsWith(rootPath);
    } catch {
      return false;
    }
  }

  public checkPermissions(absolutePath: string): {
    readable: boolean;
    writable: boolean;
    executable: boolean;
  } {
    const check = (mode: number): boolean => {
      try {
        fsSync.accessSync(absolutePath, mode);
        return true;
      } catch {
        return false;
      }
    };
    return {
      readable: check(fsSync.constants.R_OK),
      writable: check(fsSync.constants.W_OK),
      executable: check(fsSync.constants.X_OK),
    };
  }

  // ─── Persistence ─────────────────────────────────────────────────────────

  private async _load(): Promise<void> {
    try {
      await fs.mkdir(NEXUS_DIR, { recursive: true });
      const raw = await fs.readFile(TRUST_FILE, 'utf-8');
      const list: IWorkspaceTrust[] = JSON.parse(raw);
      for (const entry of list) {
        this._trustedPaths.set(entry.path, entry);
      }
    } catch {
      this._trustedPaths.clear();
    }
  }

  private async _persist(): Promise<void> {
    try {
      await fs.mkdir(NEXUS_DIR, { recursive: true });
      const list = [...this._trustedPaths.values()];
      await fs.writeFile(TRUST_FILE, JSON.stringify(list, null, 2), 'utf-8');
    } catch (err) {
      this._log.error('Failed to persist trust store', { err });
    }
  }
}
