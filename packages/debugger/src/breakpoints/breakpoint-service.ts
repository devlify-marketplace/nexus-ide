/**
 * @nexus/debugger — BreakpointService
 * Manages breakpoints across all files. Emits change events so the debug
 * service and UI can react to additions / removals / modifications.
 */

import { EventEmitter } from 'events';
import { randomUUID } from 'crypto';
import { Breakpoint } from '../models/debugger';

export type BreakpointChangeEvent =
  | { kind: 'added'; breakpoint: Breakpoint }
  | { kind: 'removed'; breakpoint: Breakpoint }
  | { kind: 'updated'; breakpoint: Breakpoint };

export class BreakpointService extends EventEmitter {
  /** source path → breakpoints */
  private readonly _store: Map<string, Map<string, Breakpoint>> = new Map();

  // ─── Add ────────────────────────────────────────────────────────────────────

  /**
   * Add a new breakpoint to `source` at `line`.
   * Returns the created breakpoint.
   */
  add(
    source: string,
    line: number,
    opts: Partial<Pick<Breakpoint, 'column' | 'condition' | 'logMessage' | 'enabled'>> = {}
  ): Breakpoint {
    const bp: Breakpoint = {
      id: randomUUID(),
      source,
      line,
      column: opts.column,
      condition: opts.condition,
      logMessage: opts.logMessage,
      enabled: opts.enabled ?? true,
    };
    if (!this._store.has(source)) this._store.set(source, new Map());
    this._store.get(source)!.set(bp.id, bp);
    this.emit('change', { kind: 'added', breakpoint: bp } satisfies BreakpointChangeEvent);
    return bp;
  }

  // ─── Remove ─────────────────────────────────────────────────────────────────

  /**
   * Remove a breakpoint by ID.
   * Returns `true` if found and removed, `false` otherwise.
   */
  remove(id: string): boolean {
    for (const [source, bps] of this._store) {
      const bp = bps.get(id);
      if (bp) {
        bps.delete(id);
        if (bps.size === 0) this._store.delete(source);
        this.emit('change', { kind: 'removed', breakpoint: bp } satisfies BreakpointChangeEvent);
        return true;
      }
    }
    return false;
  }

  /** Remove all breakpoints for a specific source file. */
  clearFile(source: string): void {
    const bps = this._store.get(source);
    if (!bps) return;
    for (const bp of bps.values()) {
      this.emit('change', { kind: 'removed', breakpoint: bp } satisfies BreakpointChangeEvent);
    }
    this._store.delete(source);
  }

  /** Remove all breakpoints across all files. */
  clearAll(): void {
    for (const source of [...this._store.keys()]) {
      this.clearFile(source);
    }
  }

  // ─── Update ─────────────────────────────────────────────────────────────────

  /** Toggle enabled/disabled state of a breakpoint. */
  toggle(id: string): Breakpoint | null {
    const bp = this._findById(id);
    if (!bp) return null;
    bp.enabled = !bp.enabled;
    this.emit('change', { kind: 'updated', breakpoint: bp } satisfies BreakpointChangeEvent);
    return bp;
  }

  /** Update condition or logMessage of an existing breakpoint. */
  update(id: string, patch: Partial<Pick<Breakpoint, 'condition' | 'logMessage' | 'enabled'>>): Breakpoint | null {
    const bp = this._findById(id);
    if (!bp) return null;
    if (patch.condition !== undefined) bp.condition = patch.condition;
    if (patch.logMessage !== undefined) bp.logMessage = patch.logMessage;
    if (patch.enabled !== undefined) bp.enabled = patch.enabled;
    this.emit('change', { kind: 'updated', breakpoint: bp } satisfies BreakpointChangeEvent);
    return bp;
  }

  // ─── Query ──────────────────────────────────────────────────────────────────

  /** Get all breakpoints for a source file. */
  getForFile(source: string): Breakpoint[] {
    return Array.from(this._store.get(source)?.values() ?? []);
  }

  /** Get all breakpoints across all files. */
  getAll(): Breakpoint[] {
    const result: Breakpoint[] = [];
    for (const bps of this._store.values()) result.push(...bps.values());
    return result;
  }

  /** Find a breakpoint by ID. */
  getById(id: string): Breakpoint | null {
    return this._findById(id);
  }

  /** Count of all breakpoints. */
  get count(): number {
    let n = 0;
    for (const bps of this._store.values()) n += bps.size;
    return n;
  }

  // ─── Private ────────────────────────────────────────────────────────────────

  private _findById(id: string): Breakpoint | null {
    for (const bps of this._store.values()) {
      if (bps.has(id)) return bps.get(id)!;
    }
    return null;
  }
}
