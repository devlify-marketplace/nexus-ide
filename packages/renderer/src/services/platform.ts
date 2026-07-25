/**
 * @nexus/renderer — Platform Integration Service
 *
 * Provides OS-level integration including native notifications,
 * credential storage, file associations, and platform-specific features.
 */

export type Platform = 'windows' | 'linux' | 'macos' | 'android' | 'unknown';

export interface NativeNotification {
  title: string;
  body: string;
  iconPath?: string;
  durationMs?: number;   // 0 = persistent
  actions?: Array<{ id: string; label: string }>;
}

export interface FileAssociation {
  extension: string;     // e.g. '.nx', '.ts'
  mimeType: string;
  appPath: string;
}

export class PlatformService {
  private _platform: Platform;
  private _credentialStore = new Map<string, string>();
  private _fileAssociations = new Map<string, FileAssociation>();

  constructor() {
    this._platform = this._detectPlatform();
  }

  getPlatform(): Platform {
    return this._platform;
  }

  // ── Notifications ───────────────────────────────────────────────
  sendNotification(notif: NativeNotification): boolean {
    // Production: Windows Toast / libnotify DBus / NSUserNotification
    console.log(`[Platform][${this._platform}] Notification: ${notif.title} — ${notif.body}`);
    return true;
  }

  // ── File Associations ────────────────────────────────────────────
  registerFileAssociation(assoc: FileAssociation): void {
    this._fileAssociations.set(assoc.extension, assoc);
  }

  getFileAssociation(extension: string): FileAssociation | undefined {
    return this._fileAssociations.get(extension);
  }

  // ── Credential Storage ───────────────────────────────────────────
  storeCredential(key: string, value: string): void {
    // Production: Windows Credential Manager / Secret Service DBus / macOS Keychain
    this._credentialStore.set(key, value);
  }

  retrieveCredential(key: string): string | null {
    return this._credentialStore.get(key) ?? null;
  }

  deleteCredential(key: string): boolean {
    return this._credentialStore.delete(key);
  }

  // ── Platform-specific capabilities ──────────────────────────────
  supportsJumpLists(): boolean   { return this._platform === 'windows'; }
  supportsDBus(): boolean        { return this._platform === 'linux';   }
  supportsKeychain(): boolean    { return this._platform === 'macos';   }
  supportsWayland(): boolean     { return this._platform === 'linux';   }
  supportsAppleSilicon(): boolean {
    return this._platform === 'macos' && process.arch === 'arm64';
  }

  // ── Windows-specific ────────────────────────────────────────────
  setJumpListEntries(entries: Array<{ title: string; command: string }>): boolean {
    if (this._platform !== 'windows') return false;
    console.log(`[Platform][Windows] Jump list updated with ${entries.length} entries.`);
    return true;
  }

  // ── Linux-specific ───────────────────────────────────────────────
  sendDBusSignal(busName: string, signal: string, payload: unknown): boolean {
    if (this._platform !== 'linux') return false;
    console.log(`[Platform][Linux] DBus signal: ${busName}.${signal}`);
    return true;
  }

  // ── macOS-specific ───────────────────────────────────────────────
  updateDockBadge(count: number): boolean {
    if (this._platform !== 'macos') return false;
    console.log(`[Platform][macOS] Dock badge: ${count}`);
    return true;
  }

  private _detectPlatform(): Platform {
    const p = process.platform;
    if (p === 'win32')  return 'windows';
    if (p === 'darwin') return 'macos';
    if (p === 'linux')  return 'linux';
    return 'unknown';
  }
}
