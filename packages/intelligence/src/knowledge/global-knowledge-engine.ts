/**
 * @nexus/intelligence — Global Knowledge Engine
 */

export interface KnowledgeEntry {
  id: string;
  category: 'architecture_decision' | 'coding_standard' | 'api_schema' | 'debug_insight';
  title: string;
  content: string;
  tags: string[];
}

export class GlobalKnowledgeEngine {
  private _entries = new Map<string, KnowledgeEntry>();

  storeKnowledge(entry: Omit<KnowledgeEntry, 'id'>): KnowledgeEntry {
    const id = `know-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const fullEntry: KnowledgeEntry = { ...entry, id };
    this._entries.set(id, fullEntry);
    return fullEntry;
  }

  queryKnowledge(tag: string): KnowledgeEntry[] {
    return Array.from(this._entries.values()).filter(e => e.tags.includes(tag));
  }
}
