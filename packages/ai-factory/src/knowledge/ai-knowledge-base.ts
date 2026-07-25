/**
 * @nexus/ai-factory — AI Knowledge Base
 */

export interface KnowledgeEntry {
  id: string;
  title: string;
  content: string;
  tags: string[];
}

export class AiKnowledgeBase {
  private _entries = new Map<string, KnowledgeEntry>();

  storeEntry(title: string, content: string, tags: string[] = []): KnowledgeEntry {
    const id = `kb-${Date.now()}`;
    const entry: KnowledgeEntry = { id, title, content, tags };
    this._entries.set(id, entry);
    return entry;
  }

  search(query: string): KnowledgeEntry[] {
    const q = query.toLowerCase();
    return Array.from(this._entries.values()).filter(
      e => e.title.toLowerCase().includes(q) || e.content.toLowerCase().includes(q)
    );
  }
}
