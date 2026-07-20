/**
 * @nexus/lsp — LspService (Master Facade)
 *
 * The single entry point for all language intelligence.
 * Orchestrates LanguageServerManager, LspClient instances,
 * DiagnosticsService, SymbolService, IndexingService, and SemanticTokenService.
 */

import { EventEmitter } from 'events';
import { LanguageServerManager } from '../server/manager';
import { LspClient } from '../client';
import { DiagnosticsService } from '../diagnostics';
import { SymbolService } from '../symbols';
import { IndexingService } from '../indexing';
import { SemanticTokenService } from '../semantic';
import { LspSettingsService } from './settings';
import { LanguageRegistry } from '../registry';
import { monacoPositionToLsp, lspRangeToMonaco } from '../utils';
import type {
  ILspSettings, ICompletionItem, IHoverResult, IDocumentSymbol,
  ILocation, IRenameResult, IDiagnostic, ISignatureHelp, ICodeAction,
  ITextEdit, IRange,
} from '../models';

export class LspService extends EventEmitter {
  private readonly _manager: LanguageServerManager;
  private readonly _clients: Map<string, LspClient> = new Map();
  private readonly _diagnostics: DiagnosticsService;
  private readonly _symbols: SymbolService;
  private readonly _indexing: IndexingService;
  private readonly _semantic: SemanticTokenService;
  private readonly _settingsSvc: LspSettingsService;
  private _settings: ILspSettings;

  constructor(settingsFilePath?: string) {
    super();
    this._settingsSvc = new LspSettingsService(settingsFilePath);
    this._settings = this._settingsSvc.load();
    this._manager = new LanguageServerManager();
    this._diagnostics = new DiagnosticsService({ diagnosticsLevel: this._settings.diagnosticsLevel });
    this._symbols = new SymbolService();
    this._indexing = new IndexingService();
    this._semantic = new SemanticTokenService();

    // Forward manager events
    this._manager.on('server:started', (id: string) => this.emit('server:started', id));
    this._manager.on('server:stopped', (id: string) => this.emit('server:stopped', id));
    this._manager.on('server:crashed', (id: string) => {
      this.emit('server:crashed', id);
      this._handleCrash(id);
    });

    // Forward diagnostics
    this._diagnostics.on('changed', (ev: { uri: string; diagnostics: IDiagnostic[] }) =>
      this.emit('diagnostics', ev));

    // Forward symbol/index events
    this._indexing.on('indexed', (ev: { uri: string; count: number }) =>
      this.emit('indexed', ev));
  }

  /** Set the workspace root URI before starting any servers. */
  public setRoot(rootUri: string): void {
    this._manager.setRoot(rootUri);
  }

  // ─── Server Lifecycle ──────────────────────────────────────────────────────

  /** Start the language server for a given language id and return a client. */
  public async ensureClient(languageId: string): Promise<LspClient | null> {
    if (!this._settings.enabled) return null;
    if (!LanguageRegistry.get(languageId)?.serverConfig) return null;

    if (this._clients.has(languageId)) return this._clients.get(languageId)!;

    const transport = await this._manager.start(languageId);
    const client = new LspClient(languageId, transport);

    // Wire diagnostics from this client
    client.on('diagnostics', (ev: { uri: string; diagnostics: IDiagnostic[] }) => {
      this._diagnostics.publish(ev.uri, ev.diagnostics);
    });

    this._clients.set(languageId, client);
    return client;
  }

  /** Get an already-started client (or null). */
  public getClient(languageId: string): LspClient | null {
    return this._clients.get(languageId) ?? null;
  }

  /** Stop a language server and dispose its client. */
  public async stopServer(languageId: string): Promise<void> {
    const client = this._clients.get(languageId);
    if (client) { client.dispose(); this._clients.delete(languageId); }
    await this._manager.stop(languageId);
  }

  // ─── Document Notifications ────────────────────────────────────────────────

  /** Notify that a file was opened — auto-starts the server if needed. */
  public async openDocument(uri: string, text: string, languageId: string): Promise<void> {
    const client = await this.ensureClient(languageId);
    if (!client) return;
    client.didOpen(uri, text);
    // Kick off background symbol indexing
    this._backgroundIndex(client, uri);
  }

  /** Notify of document change (debounced background indexing). */
  public changeDocument(uri: string, text: string, languageId: string): void {
    const client = this.getClient(languageId);
    if (!client) return;
    client.didChange(uri, text);
    this._symbols.invalidate(uri);
    this._debouncedIndex(client, uri);
  }

  private _indexTimer: NodeJS.Timeout | null = null;
  private _debouncedIndex(client: LspClient, uri: string): void {
    if (this._indexTimer) clearTimeout(this._indexTimer);
    this._indexTimer = setTimeout(() => {
      this._indexTimer = null;
      this._backgroundIndex(client, uri);
    }, 500);
  }

  /** Notify that a document was closed. */
  public closeDocument(uri: string, languageId: string): void {
    const client = this.getClient(languageId);
    if (!client) return;
    client.didClose(uri);
    this._symbols.invalidate(uri);
    this._diagnostics.clear(uri);
  }

  /** Notify that a document was saved (triggers format-on-save). */
  public async saveDocument(uri: string, languageId: string): Promise<ITextEdit[]> {
    const client = this.getClient(languageId);
    if (!client) return [];
    client.didSave(uri);
    if (this._settings.formatOnSave) {
      return client.format(uri, 2, true);
    }
    return [];
  }

  // ─── Intelligence Methods ─────────────────────────────────────────────────

  public async completion(uri: string, languageId: string, line: number, column: number, triggerChar?: string): Promise<ICompletionItem[]> {
    const client = this.getClient(languageId);
    if (!client) return [];
    const pos = monacoPositionToLsp(line, column);
    return client.completion(uri, pos, triggerChar);
  }

  public async hover(uri: string, languageId: string, line: number, column: number): Promise<IHoverResult | null> {
    const client = this.getClient(languageId);
    if (!client) return null;
    return client.hover(uri, monacoPositionToLsp(line, column));
  }

  public async definition(uri: string, languageId: string, line: number, column: number): Promise<ILocation[]> {
    const client = this.getClient(languageId);
    if (!client) return [];
    return client.definition(uri, monacoPositionToLsp(line, column));
  }

  public async declaration(uri: string, languageId: string, line: number, column: number): Promise<ILocation[]> {
    const client = this.getClient(languageId);
    if (!client) return [];
    return client.declaration(uri, monacoPositionToLsp(line, column));
  }

  public async implementation(uri: string, languageId: string, line: number, column: number): Promise<ILocation[]> {
    const client = this.getClient(languageId);
    if (!client) return [];
    return client.implementation(uri, monacoPositionToLsp(line, column));
  }

  public async typeDefinition(uri: string, languageId: string, line: number, column: number): Promise<ILocation[]> {
    const client = this.getClient(languageId);
    if (!client) return [];
    return client.typeDefinition(uri, monacoPositionToLsp(line, column));
  }

  public async references(uri: string, languageId: string, line: number, column: number): Promise<ILocation[]> {
    const client = this.getClient(languageId);
    if (!client) return [];
    return client.references(uri, monacoPositionToLsp(line, column));
  }

  public async rename(uri: string, languageId: string, line: number, column: number, newName: string): Promise<IRenameResult | null> {
    const client = this.getClient(languageId);
    if (!client) return null;
    return client.rename(uri, monacoPositionToLsp(line, column), newName);
  }

  public async format(uri: string, languageId: string): Promise<ITextEdit[]> {
    const client = this.getClient(languageId);
    if (!client) return [];
    return client.format(uri, 2, true);
  }

  public async signatureHelp(uri: string, languageId: string, line: number, column: number): Promise<ISignatureHelp | null> {
    const client = this.getClient(languageId);
    if (!client) return null;
    return client.signatureHelp(uri, monacoPositionToLsp(line, column));
  }

  public async documentSymbols(uri: string, languageId: string): Promise<IDocumentSymbol[]> {
    const client = this.getClient(languageId);
    if (!client) return [];
    return this._symbols.getDocumentSymbols(client, uri);
  }

  public async codeActions(uri: string, languageId: string, range: IRange): Promise<ICodeAction[]> {
    const client = this.getClient(languageId);
    if (!client) return [];
    return client.codeActions(uri, range);
  }

  /** Workspace symbol search. */
  public searchSymbols(query: string) {
    return this._indexing.search(query);
  }

  // ─── Diagnostics Accessors ────────────────────────────────────────────────

  public getDiagnostics(uri: string): IDiagnostic[] {
    return this._diagnostics.get(uri);
  }

  public getAllDiagnostics() {
    return this._diagnostics.getAll();
  }

  public getErrorCount(): number { return this._diagnostics.getErrorCount(); }
  public getWarningCount(): number { return this._diagnostics.getWarningCount(); }

  // ─── Settings ─────────────────────────────────────────────────────────────

  public getSettings(): ILspSettings { return { ...this._settings }; }

  public updateSettings(partial: Partial<ILspSettings>): void {
    this._settings = { ...this._settings, ...partial };
    this._diagnostics.updateSettings({ diagnosticsLevel: this._settings.diagnosticsLevel });
    this._settingsSvc.save(this._settings);
    this.emit('settings:changed', this._settings);
  }

  // ─── Server Status ────────────────────────────────────────────────────────

  public getServerStatuses() { return this._manager.getAllStatuses(); }

  // ─── Dispose ──────────────────────────────────────────────────────────────

  public async dispose(): Promise<void> {
    for (const client of this._clients.values()) client.dispose();
    this._clients.clear();
    await this._manager.dispose();
    this._diagnostics.clearAll();
    this._symbols.clearAll();
    this._indexing.fileCount; // just reference
    this.removeAllListeners();
  }

  // ─── Private ──────────────────────────────────────────────────────────────

  private async _backgroundIndex(client: LspClient, uri: string): Promise<void> {
    try {
      const symbols = await this._symbols.getDocumentSymbols(client, uri, true);
      this._indexing.index(uri, symbols);
    } catch { /* non-fatal */ }
  }

  private async _handleCrash(languageId: string): Promise<void> {
    this.emit('server:recovering', languageId);
    try {
      await new Promise((r) => setTimeout(r, 1000));
      await this._manager.restart(languageId);
    } catch (err) {
      this.emit('server:error', { languageId, error: err });
    }
  }
}
