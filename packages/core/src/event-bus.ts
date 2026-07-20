/**
 * @nexus/core — Global Event Bus
 *
 * Application-wide typed event bus that decouples modules.
 * All cross-module communication should go through the event bus.
 * Direct imports between feature packages are discouraged.
 *
 * Pattern: Publisher emits → Bus dispatches → Subscriber handles
 */

import { TypedEventEmitter } from '@nexus/shared';
import type { IDisposable, LifecycleState } from '@nexus/shared';
import type { INotification } from '@nexus/services';
import type { IPluginRegistryEntry } from '@nexus/plugins';

// ─── Application Event Map ────────────────────────────────────────────────────

/**
 * The exhaustive map of all events the Nexus IDE bus can carry.
 * Add new events here as new subsystems are introduced.
 */
// Alias map with void replaced by undefined to satisfy Record<string, unknown>
export type INexusEventMap = {
  // ── Application Lifecycle ──
  'app:ready': undefined;
  'app:before-quit': undefined;
  'app:quit': undefined;
  'app:lifecycle-changed': { state: LifecycleState };
  'app:error': Error;

  // ── Window ──
  'window:focus': undefined;
  'window:blur': undefined;
  'window:fullscreen-changed': boolean;
  'window:close-requested': undefined;

  // ── Workspace ──
  'workspace:opened': { path: string };
  'workspace:closed': undefined;
  'workspace:file-created': { uri: string };
  'workspace:file-deleted': { uri: string };
  'workspace:file-changed': { uri: string };
  'workspace:file-renamed': { oldUri: string; newUri: string };

  // ── Editor ──
  'editor:file-opened': { uri: string; tabIndex: number };
  'editor:file-closed': { uri: string };
  'editor:file-saved': { uri: string };
  'editor:active-changed': { uri: string | null };
  'editor:cursor-changed': { uri: string; line: number; column: number };
  'editor:content-changed': { uri: string };

  // ── Terminal ──
  'terminal:created': { id: string };
  'terminal:destroyed': { id: string };
  'terminal:active-changed': { id: string | null };

  // ── Git ──
  'git:status-changed': { branch: string; changedFiles: number };
  'git:operation-started': { operation: string };
  'git:operation-completed': { operation: string; success: boolean };

  // ── AI ──
  'ai:completion-requested': { uri: string; position: { line: number; column: number } };
  'ai:completion-received': { uri: string };
  'ai:chat-message': { role: 'user' | 'assistant'; content: string };
  'ai:provider-changed': { provider: string };

  // ── Debugger ──
  'debugger:session-started': { sessionId: string };
  'debugger:session-ended': { sessionId: string };
  'debugger:breakpoint-added': { uri: string; line: number };
  'debugger:breakpoint-removed': { uri: string; line: number };
  'debugger:paused': { uri: string; line: number; reason: string };
  'debugger:resumed': undefined;

  // ── Plugins ──
  'plugin:activated': IPluginRegistryEntry;
  'plugin:deactivated': IPluginRegistryEntry;

  // ── Notifications ──
  'notification:show': INotification;

  // ── Configuration ──
  'config:changed': { key: string; oldValue: unknown; newValue: unknown };

  // ── Theme ──
  'theme:changed': { previous: string; current: string };
};

// ─── Event Bus ────────────────────────────────────────────────────────────────

/**
 * The singleton application event bus. All modules communicate through this.
 */
export class NexusEventBus extends TypedEventEmitter<INexusEventMap> {
  private readonly _history: Array<{ event: keyof INexusEventMap; timestamp: number }> = [];
  private readonly _maxHistorySize = 500;

  /**
   * Emits an event and records it in the history buffer.
   */
  public override emit<K extends keyof INexusEventMap>(
    ...args: INexusEventMap[K] extends void
      ? [event: K]
      : [event: K, payload: INexusEventMap[K]]
  ): void {
    const [event] = args;
    this._history.push({ event, timestamp: Date.now() });
    if (this._history.length > this._maxHistorySize) {
      this._history.shift();
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    super.emit(...(args as [any, any]));
  }

  /**
   * Returns the recent event history (useful for debugging).
   */
  public getHistory(): ReadonlyArray<{ event: keyof INexusEventMap; timestamp: number }> {
    return this._history;
  }

  /**
   * Clears the event history.
   */
  public clearHistory(): void {
    this._history.length = 0;
  }
}
