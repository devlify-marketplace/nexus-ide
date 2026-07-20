/**
 * @nexus/shared — Shared Types & Interfaces
 *
 * Core type definitions used across all Nexus IDE packages.
 * All types are strictly defined and exported for external consumption.
 */
/** A discriminated union representing success or failure of an operation. */
export type Result<T, E = Error> = {
    ok: true;
    value: T;
} | {
    ok: false;
    error: E;
};
/** Creates a successful Result. */
export declare const ok: <T>(value: T) => Result<T, never>;
/** Creates a failed Result. */
export declare const err: <E = Error>(error: E) => Result<never, E>;
/** Any resource that can be released / cleaned up. */
export interface IDisposable {
    dispose(): void;
}
/** A collection of disposables that can be disposed together. */
export declare class DisposableCollection implements IDisposable {
    private readonly _disposables;
    add(disposable: IDisposable): void;
    dispose(): void;
}
export interface IVersion {
    major: number;
    minor: number;
    patch: number;
    label?: string;
}
export declare const parseVersion: (raw: string) => IVersion;
export declare const versionToString: (v: IVersion) => string;
export type Platform = 'linux' | 'darwin' | 'win32' | 'android' | 'ios' | 'web';
export type Architecture = 'x64' | 'arm64' | 'ia32' | 'unknown';
export type RuntimeEnvironment = 'electron-main' | 'electron-renderer' | 'node' | 'browser';
export interface IPlatformInfo {
    platform: Platform;
    arch: Architecture;
    runtime: RuntimeEnvironment;
    version: string;
}
/**
 * Generates a deterministic, monotonically-increasing unique ID with an optional prefix.
 * In production, consider using crypto.randomUUID() for globally unique IDs.
 */
export declare const generateId: (prefix?: string) => string;
/** A normalized file system URI string (e.g. "file:///home/user/project/index.ts"). */
export type FileUri = string & {
    readonly __brand: 'FileUri';
};
export declare const toFileUri: (absolutePath: string) => FileUri;
export interface ICancellationToken {
    readonly isCancellationRequested: boolean;
    onCancellationRequested(listener: () => void): IDisposable;
}
export declare class CancellationTokenSource {
    private _cancelled;
    private _listeners;
    get token(): ICancellationToken;
    cancel(): void;
}
export declare enum Severity {
    Trace = 0,
    Debug = 1,
    Info = 2,
    Warning = 3,
    Error = 4,
    Critical = 5
}
export type LifecycleState = 'uninitialized' | 'initializing' | 'ready' | 'suspended' | 'stopping' | 'stopped' | 'error';
//# sourceMappingURL=types.d.ts.map