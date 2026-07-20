import { TypedEventEmitter } from '@nexus/shared';
import type { IDisposable } from '@nexus/shared';

export interface IGitChange {
  path: string;
  status: 'modified' | 'added' | 'deleted' | 'untracked' | 'conflicted';
}

export interface IGitState {
  rootPath: string;
  branch: string;
  aheadCount: number;
  behindCount: number;
  changes: IGitChange[];
  isRebasing: boolean;
  isMerging: boolean;
  hasConflicts: boolean;
}

type GitEvents = {
  'status:changed': IGitState;
};

export class GitService extends TypedEventEmitter<GitEvents> implements IDisposable {
  private _isInitialized = false;
  private _state: IGitState | null = null;

  public get isInitialized(): boolean {
    return this._isInitialized;
  }

  public getState(): IGitState | null {
    return this._state ? Object.freeze({ ...this._state }) : null;
  }

  public async initialize(rootPath: string): Promise<void> {
    this._state = {
      rootPath,
      branch: 'main',
      aheadCount: 0,
      behindCount: 0,
      changes: [],
      isRebasing: false,
      isMerging: false,
      hasConflicts: false,
    };
    this._isInitialized = true;
    this.emit('status:changed', this._state);
  }

  public async refresh(): Promise<void> {
    if (!this._isInitialized || !this._state) return;
    this.emit('status:changed', this._state);
  }

  public async stage(files: string[]): Promise<void> {
    if (!this._isInitialized) return;
  }

  public async commit(message: string): Promise<void> {
    if (!this._isInitialized) return;
  }

  public async pull(): Promise<void> {
    if (!this._isInitialized) return;
  }

  public async push(): Promise<void> {
    if (!this._isInitialized) return;
  }

  public dispose(): void {
    this.removeAllListeners();
  }
}
