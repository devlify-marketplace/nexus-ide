/**
 * @nexus/native — Crash Recovery Service
 *
 * Captures process exit exceptions, serializes state backups, and runs recovery triggers.
 */

import * as fs from 'fs';
import * as path from 'path';

export interface RecoverySnapshot {
  workspaceId: string;
  activeFiles: string[];
  openedBuffers: Record<string, string>; // path -> content
  timestamp: number;
}

export class CrashRecoveryService {
  private _snapshotPath: string;

  constructor(workspaceDir: string) {
    if (!fs.existsSync(workspaceDir)) {
      fs.mkdirSync(workspaceDir, { recursive: true });
    }
    this._snapshotPath = path.join(workspaceDir, 'recovery-snapshot.json');
  }

  /** Write workspace recovery snapshot state to disk */
  saveSnapshot(snapshot: RecoverySnapshot): void {
    fs.writeFileSync(this._snapshotPath, JSON.stringify(snapshot, null, 2));
  }

  /** Read workspace recovery snapshot state from disk */
  loadSnapshot(): RecoverySnapshot | null {
    if (!fs.existsSync(this._snapshotPath)) {
      return null;
    }
    try {
      return JSON.parse(fs.readFileSync(this._snapshotPath, 'utf8')) as RecoverySnapshot;
    } catch {
      return null;
    }
  }

  /** Trigger simulated crash detection */
  checkCrashDetected(): boolean {
    const crashMarker = this._snapshotPath.replace('.json', '.crash');
    if (fs.existsSync(crashMarker)) {
      fs.unlinkSync(crashMarker);
      return true;
    }
    return false;
  }

  /** Generate marker to indicate unsafe shutdown */
  markUnsafeShutdown(): void {
    const crashMarker = this._snapshotPath.replace('.json', '.crash');
    fs.writeFileSync(crashMarker, 'unsafe');
  }

  clearRecoveryState(): void {
    if (fs.existsSync(this._snapshotPath)) {
      fs.unlinkSync(this._snapshotPath);
    }
  }
}
