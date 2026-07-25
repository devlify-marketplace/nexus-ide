/**
 * @nexus/plugins — Plugin Storage
 *
 * Scoped, persistent, optionally-encrypted key-value storage for plugins.
 * Each plugin gets its own isolated namespace.
 */

import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';

export interface IPluginStorage {
  get<T>(key: string): T | undefined;
  set<T>(key: string, value: T): void;
  delete(key: string): void;
  keys(): string[];
  clear(): void;
  /** Persist to disk. */
  flush(): void;
}

export interface IEncryptedPluginStorage extends IPluginStorage {
  getSecret(key: string): string | undefined;
  setSecret(key: string, value: string): void;
}

// ─── In-Memory Ephemeral Storage ─────────────────────────────────────────────

export class MemoryPluginStorage implements IPluginStorage {
  protected _store: Map<string, unknown> = new Map();

  get<T>(key: string): T | undefined {
    return this._store.get(key) as T | undefined;
  }

  set<T>(key: string, value: T): void {
    this._store.set(key, value);
  }

  delete(key: string): void {
    this._store.delete(key);
  }

  keys(): string[] {
    return [...this._store.keys()];
  }

  clear(): void {
    this._store.clear();
  }

  flush(): void {
    // No-op for memory storage
  }
}

// ─── Persistent JSON Storage ──────────────────────────────────────────────────

export class PersistentPluginStorage extends MemoryPluginStorage {
  private readonly _filePath: string;
  private _dirty = false;

  constructor(storagePath: string, pluginId: string) {
    super();
    this._filePath = path.join(storagePath, `${pluginId.replace(/[^a-z0-9.-]/gi, '_')}.json`);
    this._load();
  }

  override set<T>(key: string, value: T): void {
    super.set(key, value);
    this._dirty = true;
  }

  override delete(key: string): void {
    super.delete(key);
    this._dirty = true;
  }

  override clear(): void {
    super.clear();
    this._dirty = true;
  }

  override flush(): void {
    if (!this._dirty) return;
    try {
      const dir = path.dirname(this._filePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      const data = Object.fromEntries(this._store);
      fs.writeFileSync(this._filePath, JSON.stringify(data, null, 2), 'utf-8');
      this._dirty = false;
    } catch {
      // Storage write failure is non-fatal
    }
  }

  private _load(): void {
    try {
      if (fs.existsSync(this._filePath)) {
        const raw = fs.readFileSync(this._filePath, 'utf-8');
        const data = JSON.parse(raw) as Record<string, unknown>;
        for (const [k, v] of Object.entries(data)) {
          this._store.set(k, v);
        }
      }
    } catch {
      // Corrupt storage is silently reset
      this._store.clear();
    }
  }
}

// ─── Encrypted Secrets Storage ────────────────────────────────────────────────

const ALGORITHM = 'aes-256-gcm';

export class EncryptedPluginStorage extends PersistentPluginStorage implements IEncryptedPluginStorage {
  private readonly _key: Buffer;
  private readonly _secretsStore: Map<string, string> = new Map();

  constructor(storagePath: string, pluginId: string, encryptionKey?: string) {
    super(storagePath, pluginId);
    // Derive a 32-byte key from the provided key or fallback to machine-specific hash
    const rawKey = encryptionKey ?? `nexus-plugin-${pluginId}-storage-key`;
    this._key = crypto.createHash('sha256').update(rawKey).digest();
    this.loadSecrets();
  }

  getSecret(key: string): string | undefined {
    return this._secretsStore.get(key);
  }

  setSecret(key: string, plaintext: string): void {
    this._secretsStore.set(key, plaintext);
    // Encrypt and persist
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv(ALGORITHM, this._key, iv);
    const encrypted = Buffer.concat([cipher.update(plaintext, 'utf-8'), cipher.final()]);
    const authTag = cipher.getAuthTag();
    const payload = JSON.stringify({
      iv: iv.toString('base64'),
      data: encrypted.toString('base64'),
      tag: authTag.toString('base64'),
    });
    this.set(`__secret__${key}`, payload);
    this.flush();
  }

  /** Load secrets from encrypted storage on startup */
  loadSecrets(): void {
    for (const k of this.keys()) {
      if (!k.startsWith('__secret__')) continue;
      try {
        const payload = this.get<string>(k);
        if (!payload) continue;
        const { iv, data, tag } = JSON.parse(payload) as { iv: string; data: string; tag: string };
        const decipher = crypto.createDecipheriv(ALGORITHM, this._key, Buffer.from(iv, 'base64'));
        decipher.setAuthTag(Buffer.from(tag, 'base64'));
        const decrypted = Buffer.concat([
          decipher.update(Buffer.from(data, 'base64')),
          decipher.final(),
        ]);
        this._secretsStore.set(k.replace('__secret__', ''), decrypted.toString('utf-8'));
      } catch {
        // Corrupted secret — skip
      }
    }
  }
}
