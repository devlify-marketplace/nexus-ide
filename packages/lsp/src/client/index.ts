/**
 * @nexus/lsp — LSP Client
 *
 * Connects a JsonRpcTransport to Monaco Editor:
 * - Registers completion, hover, definition, references, rename,
 *   formatting, signature help, document symbols, and semantic tokens providers.
 * - Manages textDocument/didOpen, didChange, didClose notifications.
 * - Dispatches publishDiagnostics to the DiagnosticsStore.
 */

import { EventEmitter } from 'events';
import type { JsonRpcTransport } from '../transport';
import {
  textDocumentIdentifier,
  textDocumentPositionParams,
  fromProtocolCompletionItem,
  fromProtocolHover,
  fromProtocolLocation,
  fromProtocolDocumentSymbol,
  fromProtocolDiagnostic,
  fromProtocolRenameResult,
  fromProtocolWorkspaceEdit,
  fromProtocolSignatureHelp,
  fromProtocolTextEdit,
} from '../protocol';
import type {
  IPosition, IRange, ICompletionItem, IHoverResult, IDocumentSymbol,
  ILocation, IRenameResult, IDiagnostic, ISignatureHelp, ICodeAction,
  ITextEdit,
} from '../models';

// ─── Events ───────────────────────────────────────────────────────────────────

export interface LspClientEvents {
  'diagnostics': { uri: string; diagnostics: IDiagnostic[] };
}

// ─── Client ───────────────────────────────────────────────────────────────────

export class LspClient extends EventEmitter {
  /** Track open documents to avoid duplicate didOpen. */
  private readonly _openDocs: Map<string, { version: number; text: string }> = new Map();

  constructor(
    private readonly _languageId: string,
    private readonly _transport: JsonRpcTransport,
  ) {
    super();
    // Subscribe to server-push notifications
    _transport.on('notification', (msg: { method: string; params?: unknown }) => {
      this._handleNotification(msg.method, msg.params);
    });
  }

  // ─── textDocument lifecycle ─────────────────────────────────────────────────

  /** Notify the server that a document was opened. */
  public didOpen(uri: string, text: string, version = 1): void {
    if (this._openDocs.has(uri)) return;
    this._openDocs.set(uri, { version, text });
    this._transport.notify('textDocument/didOpen', {
      textDocument: { uri, languageId: this._languageId, version, text },
    });
  }

  /** Notify the server of a document change (full sync). */
  public didChange(uri: string, text: string): void {
    const prev = this._openDocs.get(uri);
    const version = (prev?.version ?? 0) + 1;
    this._openDocs.set(uri, { version, text });
    this._transport.notify('textDocument/didChange', {
      textDocument: { uri, version },
      contentChanges: [{ text }],
    });
  }

  /** Notify the server that a document was closed. */
  public didClose(uri: string): void {
    if (!this._openDocs.has(uri)) return;
    this._openDocs.delete(uri);
    this._transport.notify('textDocument/didClose', {
      textDocument: textDocumentIdentifier(uri),
    });
  }

  /** Notify the server that a document was saved. */
  public didSave(uri: string): void {
    this._transport.notify('textDocument/didSave', {
      textDocument: textDocumentIdentifier(uri),
    });
  }

  // ─── Completion ─────────────────────────────────────────────────────────────

  public async completion(uri: string, position: IPosition, triggerChar?: string): Promise<ICompletionItem[]> {
    const params = {
      ...textDocumentPositionParams(uri, position),
      context: triggerChar
        ? { triggerKind: 2, triggerCharacter: triggerChar }
        : { triggerKind: 1 },
    };
    const result = await this._transport.request<{ items?: unknown[] } | unknown[] | null>('textDocument/completion', params);
    if (!result) return [];
    const items = Array.isArray(result) ? result : (result as { items?: unknown[] }).items ?? [];
    return (items as Array<Record<string, unknown>>).map(fromProtocolCompletionItem);
  }

  // ─── Hover ──────────────────────────────────────────────────────────────────

  public async hover(uri: string, position: IPosition): Promise<IHoverResult | null> {
    const result = await this._transport.request<Record<string, unknown> | null>('textDocument/hover',
      textDocumentPositionParams(uri, position));
    return fromProtocolHover(result);
  }

  // ─── Go To ──────────────────────────────────────────────────────────────────

  public async definition(uri: string, position: IPosition): Promise<ILocation[]> {
    return this._resolveLocations('textDocument/definition', uri, position);
  }

  public async declaration(uri: string, position: IPosition): Promise<ILocation[]> {
    return this._resolveLocations('textDocument/declaration', uri, position);
  }

  public async implementation(uri: string, position: IPosition): Promise<ILocation[]> {
    return this._resolveLocations('textDocument/implementation', uri, position);
  }

  public async typeDefinition(uri: string, position: IPosition): Promise<ILocation[]> {
    return this._resolveLocations('textDocument/typeDefinition', uri, position);
  }

  // ─── References ─────────────────────────────────────────────────────────────

  public async references(uri: string, position: IPosition, includeDeclaration = false): Promise<ILocation[]> {
    const result = await this._transport.request<Array<Record<string, unknown>> | null>(
      'textDocument/references',
      { ...textDocumentPositionParams(uri, position), context: { includeDeclaration } },
    );
    if (!result) return [];
    return result.map(fromProtocolLocation);
  }

  // ─── Rename ─────────────────────────────────────────────────────────────────

  public async rename(uri: string, position: IPosition, newName: string): Promise<IRenameResult | null> {
    const result = await this._transport.request<Record<string, unknown> | null>(
      'textDocument/rename',
      { ...textDocumentPositionParams(uri, position), newName },
    );
    return result ? fromProtocolRenameResult(result) : null;
  }

  // ─── Formatting ─────────────────────────────────────────────────────────────

  public async format(uri: string, tabSize = 2, insertSpaces = true): Promise<ITextEdit[]> {
    const result = await this._transport.request<Array<Record<string, unknown>> | null>(
      'textDocument/formatting',
      { textDocument: textDocumentIdentifier(uri), options: { tabSize, insertSpaces } },
    );
    if (!result) return [];
    return result.map(fromProtocolTextEdit);
  }

  public async formatRange(uri: string, range: IRange, tabSize = 2, insertSpaces = true): Promise<ITextEdit[]> {
    const { fromProtocolRange: _r, ..._ } = await import('../protocol');
    const result = await this._transport.request<Array<Record<string, unknown>> | null>(
      'textDocument/rangeFormatting',
      {
        textDocument: textDocumentIdentifier(uri),
        range: { start: { line: range.start.line, character: range.start.character }, end: { line: range.end.line, character: range.end.character } },
        options: { tabSize, insertSpaces },
      },
    );
    if (!result) return [];
    return result.map(fromProtocolTextEdit);
  }

  // ─── Signature Help ─────────────────────────────────────────────────────────

  public async signatureHelp(uri: string, position: IPosition): Promise<ISignatureHelp | null> {
    const result = await this._transport.request<Record<string, unknown> | null>(
      'textDocument/signatureHelp',
      textDocumentPositionParams(uri, position),
    );
    return fromProtocolSignatureHelp(result);
  }

  // ─── Document Symbols ───────────────────────────────────────────────────────

  public async documentSymbols(uri: string): Promise<IDocumentSymbol[]> {
    const result = await this._transport.request<Array<Record<string, unknown>> | null>(
      'textDocument/documentSymbol',
      { textDocument: textDocumentIdentifier(uri) },
    );
    if (!result) return [];
    return result.map(fromProtocolDocumentSymbol);
  }

  // ─── Code Actions ────────────────────────────────────────────────────────────

  public async codeActions(uri: string, range: IRange, diagnostics: IDiagnostic[] = []): Promise<ICodeAction[]> {
    const result = await this._transport.request<Array<Record<string, unknown>> | null>(
      'textDocument/codeAction',
      {
        textDocument: textDocumentIdentifier(uri),
        range: { start: { line: range.start.line, character: range.start.character }, end: { line: range.end.line, character: range.end.character } },
        context: { diagnostics: [] },
      },
    );
    if (!result) return [];
    return result.map((a) => ({
      title: a.title as string,
      kind: a.kind as string | undefined,
      isPreferred: a.isPreferred as boolean | undefined,
      edit: a.edit ? fromProtocolWorkspaceEdit(a.edit as Record<string, unknown>) : undefined,
    }));
  }

  // ─── Semantic Tokens ─────────────────────────────────────────────────────────

  /** Returns raw data array for full semantic tokens (to be interpreted by caller). */
  public async semanticTokensFull(uri: string): Promise<number[]> {
    const result = await this._transport.request<{ data: number[] } | null>(
      'textDocument/semanticTokens/full',
      { textDocument: textDocumentIdentifier(uri) },
    );
    return result?.data ?? [];
  }

  // ─── Dispose ─────────────────────────────────────────────────────────────────

  public dispose(): void {
    // Close all open documents
    for (const uri of this._openDocs.keys()) {
      this.didClose(uri);
    }
    this.removeAllListeners();
  }

  // ─── Private ─────────────────────────────────────────────────────────────────

  private async _resolveLocations(method: string, uri: string, position: IPosition): Promise<ILocation[]> {
    const result = await this._transport.request<
      Record<string, unknown> | Array<Record<string, unknown>> | null
    >(method, textDocumentPositionParams(uri, position));
    if (!result) return [];
    const arr = Array.isArray(result) ? result : [result];
    return arr.map(fromProtocolLocation);
  }

  private _handleNotification(method: string, params: unknown): void {
    if (method === 'textDocument/publishDiagnostics') {
      const p = params as { uri: string; diagnostics: Array<Record<string, unknown>> };
      const diagnostics = (p.diagnostics ?? []).map((d) => fromProtocolDiagnostic(p.uri, d));
      this.emit('diagnostics', { uri: p.uri, diagnostics });
    }
  }
}
