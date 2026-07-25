/**
 * @nexus/intelligence — Universal Search
 */

export interface SearchResultItem {
  id: string;
  title: string;
  type: 'code' | 'doc' | 'issue' | 'commit' | 'ai_chat';
  relevanceScore: number;
}

export class UniversalSearch {
  searchAll(query: string): SearchResultItem[] {
    return [
      { id: 'res-1', title: `src/auth/jwt-strategy.ts (matches '${query}')`, type: 'code', relevanceScore: 0.98 },
      { id: 'res-2', title: `ADR-004 Authentication Protocol Architecture`, type: 'doc', relevanceScore: 0.91 },
      { id: 'res-3', title: `Commit 4a9f21: Refactor security tokens`, type: 'commit', relevanceScore: 0.85 },
    ];
  }
}
