/**
 * @nexus/lsp — Symbol Service
 *
 * Provides document symbols (outline) and workspace symbols with caching.
 */

import { EventEmitter } from 'events';
import type { LspClient } from '../client';
import type { IDocumentSymbol, IWorkspaceSymbol } from '../models';

export class SymbolService extends EventEmitter {
  /** Document symbol cache: uri → symbols */
  private readonly _docCache: Map<string, IDocumentSymbol[]> = new Map();

  constructor() { super(); }

  /**
   * Get document symbols (outline) for a file.
   * Uses cache if available; otherwise requests from LSP.
   */
  public async getDocumentSymbols(client: LspClient, uri: string, fresh = false): Promise<IDocumentSymbol[]> {
    if (!fresh && this._docCache.has(uri)) {
      return this._docCache.get(uri)!;
    }
    const symbols = await client.documentSymbols(uri);
    this._docCache.set(uri, symbols);
    this.emit('documentSymbols', { uri, symbols });
    return symbols;
  }

  /** Invalidate the cache for a document (call on didChange). */
  public invalidate(uri: string): void {
    this._docCache.delete(uri);
  }

  /** Clear all caches. */
  public clearAll(): void {
    this._docCache.clear();
  }

  /** Flatten a nested symbol tree for quick outline rendering. */
  public flatten(symbols: IDocumentSymbol[], depth = 0): Array<{ symbol: IDocumentSymbol; depth: number }> {
    const result: Array<{ symbol: IDocumentSymbol; depth: number }> = [];
    for (const sym of symbols) {
      result.push({ symbol: sym, depth });
      if (sym.children?.length) {
        result.push(...this.flatten(sym.children, depth + 1));
      }
    }
    return result;
  }

  /** Find the deepest symbol that contains a given line number. */
  public findAtLine(symbols: IDocumentSymbol[], line: number): IDocumentSymbol | undefined {
    for (const sym of symbols) {
      if (line >= sym.range.start.line && line <= sym.range.end.line) {
        const child = sym.children ? this.findAtLine(sym.children, line) : undefined;
        return child ?? sym;
      }
    }
    return undefined;
  }
}
