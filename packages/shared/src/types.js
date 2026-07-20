"use strict";
/**
 * @nexus/shared — Shared Types & Interfaces
 *
 * Core type definitions used across all Nexus IDE packages.
 * All types are strictly defined and exported for external consumption.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.Severity = exports.CancellationTokenSource = exports.toFileUri = exports.generateId = exports.versionToString = exports.parseVersion = exports.DisposableCollection = exports.err = exports.ok = void 0;
/** Creates a successful Result. */
const ok = (value) => ({ ok: true, value });
exports.ok = ok;
/** Creates a failed Result. */
const err = (error) => ({ ok: false, error });
exports.err = err;
/** A collection of disposables that can be disposed together. */
class DisposableCollection {
    _disposables = [];
    add(disposable) {
        this._disposables.push(disposable);
    }
    dispose() {
        this._disposables.forEach((d) => d.dispose());
        this._disposables.length = 0;
    }
}
exports.DisposableCollection = DisposableCollection;
const parseVersion = (raw) => {
    const [core, label] = raw.split('-');
    const [major, minor, patch] = (core ?? '0.0.0').split('.').map(Number);
    return { major: major ?? 0, minor: minor ?? 0, patch: patch ?? 0, label };
};
exports.parseVersion = parseVersion;
const versionToString = (v) => `${v.major}.${v.minor}.${v.patch}${v.label ? `-${v.label}` : ''}`;
exports.versionToString = versionToString;
// ─── Unique ID ────────────────────────────────────────────────────────────────
let _idCounter = 0;
/**
 * Generates a deterministic, monotonically-increasing unique ID with an optional prefix.
 * In production, consider using crypto.randomUUID() for globally unique IDs.
 */
const generateId = (prefix = 'nexus') => `${prefix}_${Date.now()}_${(++_idCounter).toString(36)}`;
exports.generateId = generateId;
const toFileUri = (absolutePath) => `file://${absolutePath}`;
exports.toFileUri = toFileUri;
class CancellationTokenSource {
    _cancelled = false;
    _listeners = [];
    get token() {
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
    cancel() {
        if (!this._cancelled) {
            this._cancelled = true;
            this._listeners.forEach((l) => l());
            this._listeners = [];
        }
    }
}
exports.CancellationTokenSource = CancellationTokenSource;
// ─── Severity ─────────────────────────────────────────────────────────────────
var Severity;
(function (Severity) {
    Severity[Severity["Trace"] = 0] = "Trace";
    Severity[Severity["Debug"] = 1] = "Debug";
    Severity[Severity["Info"] = 2] = "Info";
    Severity[Severity["Warning"] = 3] = "Warning";
    Severity[Severity["Error"] = 4] = "Error";
    Severity[Severity["Critical"] = 5] = "Critical";
})(Severity || (exports.Severity = Severity = {}));
//# sourceMappingURL=types.js.map