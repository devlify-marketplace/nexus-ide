/**
 * @nexus/workspace — Search Service (Phase 3 Preparation)
 *
 * Infrastructure layer for workspace search. Provides file-name search
 * via the in-memory index. Full text/symbol search (ripgrep / tree-sitter)
 * is wired in Phase 5. This service defines the contract and stubs today.
 */

import * as path from 'path';
import { TypedEventEmitter } from '@nexus/shared';
import type { IDisposable } from '@nexus/shared';
import { Logger } from '@nexus/services';
import type { ILogger } from '@nexus/services';
import type { ISearchQuery, ISearchResult, ISearchMatch, IFileIndexEntry } from './types';

// ─── Events ───────────────────────────────────────────────────────────────────

type SearchEvents = {
  'search:started': ISearchQuery;
  'search:result': ISearchMatch;
  'search:complete': ISearchResult;
  'search:cancelled': undefined;
  'search:error': Error;
};

// ─── Search Service ───────────────────────────────────────────────────────────

export class SearchService
  extends TypedEventEmitter<SearchEvents>
  implements IDisposable
{
  private readonly _log: ILogger;
  private _isBusy = false;
  private _cancel = false;
  /** Injected at runtime by WorkspaceService after indexing is ready */
  private _getIndex: (() => IFileIndexEntry[]) | null = null;

  constructor() {
    super();
    this._log = Logger.create('SearchService');
  }

  // ─── Index Binding ───────────────────────────────────────────────────────

  /** Binds the search service to a live index provider. */
  public bindIndex(provider: () => IFileIndexEntry[]): void {
    this._getIndex = provider;
  }

  // ─── File Name Search ────────────────────────────────────────────────────

  public async searchFiles(query: ISearchQuery): Promise<ISearchResult> {
    this._cancel = false;
    this._isBusy = true;
    const startMs = Date.now();
    this.emit('search:started', query);

    const matches: ISearchMatch[] = [];

    try {
      const entries = this._getIndex?.() ?? [];
      const q = query.caseSensitive ? query.text : query.text.toLowerCase();
      const regex = query.isRegex ? new RegExp(q, query.caseSensitive ? '' : 'i') : null;
      const max = query.maxResults ?? 500;

      for (const entry of entries) {
        if (this._cancel) break;
        if (entry.type === 'directory') continue;

        const target = query.caseSensitive ? entry.name : entry.name.toLowerCase();
        const hit = regex ? regex.test(target) : target.includes(q);

        if (hit) {
          const match: ISearchMatch = {
            uri: entry.uri,
            line: 0,
            column: 0,
            text: entry.name,
            preview: entry.relativePath,
          };
          matches.push(match);
          this.emit('search:result', match);
          if (matches.length >= max) break;
        }
      }

      const result: ISearchResult = {
        query,
        matches,
        totalFiles: entries.filter(e => e.type === 'file').length,
        elapsedMs: Date.now() - startMs,
      };

      this.emit('search:complete', result);
      this._log.debug('File search complete', { hits: matches.length, ms: result.elapsedMs });
      return result;
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      this.emit('search:error', error);
      throw error;
    } finally {
      this._isBusy = false;
    }
  }

  // ─── Folder Search ───────────────────────────────────────────────────────

  public async searchFolders(query: ISearchQuery): Promise<ISearchResult> {
    const dirQuery: ISearchQuery = { ...query };
    const allEntries = this._getIndex?.() ?? [];
    const dirEntries = allEntries.filter(e => e.type === 'directory');
    const tempProvider = (): IFileIndexEntry[] => dirEntries;
    const prev = this._getIndex;
    this._getIndex = tempProvider;
    const result = await this.searchFiles(dirQuery);
    this._getIndex = prev;
    return result;
  }

  // ─── Full-Text Search (Stub) ──────────────────────────────────────────────

  /**
   * Phase 3 stub — wired to ripgrep in Phase 5.
   * Returns empty result with a clear message for Phase 4 integration.
   */
  public async searchContent(_query: ISearchQuery): Promise<ISearchResult> {
    this._log.info('Content search not yet implemented — Phase 5 will wire ripgrep');
    return {
      query: _query,
      matches: [],
      totalFiles: 0,
      elapsedMs: 0,
    };
  }

  // ─── Symbol Search (Stub) ─────────────────────────────────────────────────

  /** Phase 3 stub — tree-sitter integration in Phase 5. */
  public async searchSymbols(_query: ISearchQuery): Promise<ISearchResult> {
    this._log.info('Symbol search not yet implemented — Phase 5 will wire tree-sitter');
    return {
      query: _query,
      matches: [],
      totalFiles: 0,
      elapsedMs: 0,
    };
  }

  // ─── State ───────────────────────────────────────────────────────────────

  public isBusy(): boolean {
    return this._isBusy;
  }

  public cancelSearch(): void {
    if (this._isBusy) {
      this._cancel = true;
      this.emit('search:cancelled');
    }
  }

  public dispose(): void {
    this._cancel = true;
    this.removeAllListeners();
  }
}
