/**
 * @nexus/lsp — Diagnostics Service
 *
 * Aggregates diagnostics from all active LSP clients, applies
 * severity filtering, and exposes a reactive store.
 */

import { EventEmitter } from 'events';
import type { IDiagnostic, DiagnosticSeverity, ILspSettings } from '../models';

export class DiagnosticsService extends EventEmitter {
  private readonly _store: Map<string, IDiagnostic[]> = new Map();
  private _settings: Pick<ILspSettings, 'diagnosticsLevel'>;

  constructor(settings: Pick<ILspSettings, 'diagnosticsLevel'> = { diagnosticsLevel: 'all' }) {
    super();
    this._settings = settings;
  }

  /** Called by LspClient when publishDiagnostics arrives. */
  public publish(uri: string, diagnostics: IDiagnostic[]): void {
    const filtered = this._filter(diagnostics);
    this._store.set(uri, filtered);
    this.emit('changed', { uri, diagnostics: filtered });
  }

  /** Get current diagnostics for a specific file URI. */
  public get(uri: string): IDiagnostic[] {
    return this._store.get(uri) ?? [];
  }

  /** Get all diagnostics across all files. */
  public getAll(): Array<{ uri: string; diagnostics: IDiagnostic[] }> {
    return Array.from(this._store.entries()).map(([uri, diagnostics]) => ({ uri, diagnostics }));
  }

  /** Get count of errors across all files. */
  public getErrorCount(): number {
    let count = 0;
    for (const diags of this._store.values()) {
      count += diags.filter((d) => d.severity === 'error').length;
    }
    return count;
  }

  /** Get count of warnings across all files. */
  public getWarningCount(): number {
    let count = 0;
    for (const diags of this._store.values()) {
      count += diags.filter((d) => d.severity === 'warning').length;
    }
    return count;
  }

  /** Clear diagnostics for a URI (e.g. when file is closed). */
  public clear(uri: string): void {
    this._store.delete(uri);
    this.emit('changed', { uri, diagnostics: [] });
  }

  /** Clear all diagnostics. */
  public clearAll(): void {
    for (const uri of this._store.keys()) {
      this.clear(uri);
    }
  }

  /** Update settings (e.g. when user changes diagnostics level). */
  public updateSettings(settings: Pick<ILspSettings, 'diagnosticsLevel'>): void {
    this._settings = settings;
  }

  private _filter(diagnostics: IDiagnostic[]): IDiagnostic[] {
    if (this._settings.diagnosticsLevel === 'off') return [];
    if (this._settings.diagnosticsLevel === 'errors') {
      return diagnostics.filter((d) => d.severity === 'error');
    }
    if (this._settings.diagnosticsLevel === 'warnings') {
      return diagnostics.filter((d) => d.severity === 'error' || d.severity === 'warning');
    }
    return diagnostics;
  }
}
