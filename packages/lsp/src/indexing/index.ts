/**
 * @nexus/lsp — Indexing Service
 *
 * Maintains an in-memory symbol index of the entire workspace,
 * updated incrementally as files are opened, changed, and closed.
 */

import { EventEmitter } from 'events';
import type { IDocumentSymbol, IWorkspaceSymbol } from '../models';

export class IndexingService extends EventEmitter {
  /** uri → flat list of workspace symbols */
  private readonly _index: Map<string, IWorkspaceSymbol[]> = new Map();

  constructor() { super(); }

  /** Index or re-index symbols from a document. */
  public index(uri: string, symbols: IDocumentSymbol[]): void {
    const flat = this._flatten(uri, symbols);
    this._index.set(uri, flat);
    this.emit('indexed', { uri, count: flat.length });
  }

  /** Remove a URI's symbols from the index. */
  public remove(uri: string): void {
    this._index.delete(uri);
    this.emit('removed', uri);
  }

  /** Search workspace symbols by name substring (case-insensitive). */
  public search(query: string): IWorkspaceSymbol[] {
    const q = query.toLowerCase();
    const results: IWorkspaceSymbol[] = [];
    for (const symbols of this._index.values()) {
      for (const sym of symbols) {
        if (sym.name.toLowerCase().includes(q)) results.push(sym);
        if (results.length >= 100) return results;
      }
    }
    return results;
  }

  /** Return all symbols for a specific file. */
  public getForFile(uri: string): IWorkspaceSymbol[] {
    return this._index.get(uri) ?? [];
  }

  /** Total number of indexed files. */
  public get fileCount(): number {
    return this._index.size;
  }

  /** Total number of indexed symbols. */
  public get symbolCount(): number {
    let n = 0;
    for (const s of this._index.values()) n += s.length;
    return n;
  }

  private _flatten(uri: string, symbols: IDocumentSymbol[], container?: string): IWorkspaceSymbol[] {
    const result: IWorkspaceSymbol[] = [];
    for (const sym of symbols) {
      result.push({
        name: sym.name,
        kind: sym.kind,
        location: { uri, range: sym.range },
        containerName: container,
      });
      if (sym.children?.length) {
        result.push(...this._flatten(uri, sym.children, sym.name));
      }
    }
    return result;
  }
}
