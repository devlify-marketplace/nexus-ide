/**
 * @nexus/shared — Shared Types & Interfaces
 *
 * Core type definitions used across all Nexus IDE packages.
 * All types are strictly defined and exported for external consumption.
 */

// ─── Result / Error Types ────────────────────────────────────────────────────

/** A discriminated union representing success or failure of an operation. */
export type Result<T, E = Error> =
  | { ok: true; value: T }
  | { ok: false; error: E };

/** Creates a successful Result. */
export const ok = <T>(value: T): Result<T, never> => ({ ok: true, value });

/** Creates a failed Result. */
export const err = <E = Error>(error: E): Result<never, E> => ({ ok: false, error });

// ─── Disposable Pattern ───────────────────────────────────────────────────────

/** Any resource that can be released / cleaned up. */
export interface IDisposable {
  dispose(): void;
}

/** A collection of disposables that can be disposed together. */
export class DisposableCollection implements IDisposable {
  private readonly _disposables: IDisposable[] = [];

  public add(disposable: IDisposable): void {
    this._disposables.push(disposable);
  }

  public dispose(): void {
    this._disposables.forEach((d) => d.dispose());
    this._disposables.length = 0;
  }
}

// ─── Version ─────────────────────────────────────────────────────────────────

export interface IVersion {
  major: number;
  minor: number;
  patch: number;
  label?: string;
}

export const parseVersion = (raw: string): IVersion => {
  const [core, label] = raw.split('-');
  const [major, minor, patch] = (core ?? '0.0.0').split('.').map(Number);
  return { major: major ?? 0, minor: minor ?? 0, patch: patch ?? 0, label };
};

export const versionToString = (v: IVersion): string =>
  `${v.major}.${v.minor}.${v.patch}${v.label ? `-${v.label}` : ''}`;

// ─── Platform ─────────────────────────────────────────────────────────────────

export type Platform = 'linux' | 'darwin' | 'win32' | 'android' | 'ios' | 'web';
export type Architecture = 'x64' | 'arm64' | 'ia32' | 'unknown';
export type RuntimeEnvironment = 'electron-main' | 'electron-renderer' | 'node' | 'browser';

export interface IPlatformInfo {
  platform: Platform;
  arch: Architecture;
  runtime: RuntimeEnvironment;
  version: string;
}

// ─── Unique ID ────────────────────────────────────────────────────────────────

let _idCounter = 0;

/**
 * Generates a deterministic, monotonically-increasing unique ID with an optional prefix.
 * In production, consider using crypto.randomUUID() for globally unique IDs.
 */
export const generateId = (prefix = 'nexus'): string =>
  `${prefix}_${Date.now()}_${(++_idCounter).toString(36)}`;

// ─── URI / Path Types ─────────────────────────────────────────────────────────

/** A normalized file system URI string (e.g. "file:///home/user/project/index.ts"). */
export type FileUri = string & { readonly __brand: 'FileUri' };

export const toFileUri = (absolutePath: string): FileUri =>
  `file://${absolutePath}` as FileUri;

// ─── Cancellation ─────────────────────────────────────────────────────────────

export interface ICancellationToken {
  readonly isCancellationRequested: boolean;
  onCancellationRequested(listener: () => void): IDisposable;
}

export class CancellationTokenSource {
  private _cancelled = false;
  private _listeners: Array<() => void> = [];

  public get token(): ICancellationToken {
    return {
      isCancellationRequested: this._cancelled,
      onCancellationRequested: (listener) => {
        this._listeners.push(listener);
        return {
          dispose: () => {
            this._listeners = this._listeners.filter((l) => l !== listener);
          },
        };
      },
    };
  }

  public cancel(): void {
    if (!this._cancelled) {
      this._cancelled = true;
      this._listeners.forEach((l) => l());
      this._listeners = [];
    }
  }
}

// ─── Severity ─────────────────────────────────────────────────────────────────

export enum Severity {
  Trace = 0,
  Debug = 1,
  Info = 2,
  Warning = 3,
  Error = 4,
  Critical = 5,
}

// ─── Lifecycle States ─────────────────────────────────────────────────────────

export type LifecycleState =
  | 'uninitialized'
  | 'initializing'
  | 'ready'
  | 'suspended'
  | 'stopping'
  | 'stopped'
  | 'error';
