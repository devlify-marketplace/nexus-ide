// packages/agents/src/memory/shared-memory-service.ts
import { Logger } from '../utils/logger';

/**
 * SharedMemoryService – a key-value workspace shared across all agents.
 * Stores workspace state, architecture decisions, coding standards,
 * previous conversation summaries, etc.
 *
 * In production: backed by Redis or Qdrant for persistence + semantic search.
 */
export class SharedMemoryService {
  private readonly store: Map<string, unknown> = new Map();

  constructor() {
    Logger.info('SharedMemoryService initialized');
  }

  set<T>(key: string, value: T): void {
    this.store.set(key, value);
    Logger.debug('SharedMemory set', { key });
  }

  get<T>(key: string): T | undefined {
    return this.store.get(key) as T | undefined;
  }

  has(key: string): boolean {
    return this.store.has(key);
  }

  delete(key: string): void {
    this.store.delete(key);
  }

  keys(): string[] {
    return [...this.store.keys()];
  }

  snapshot(): Record<string, unknown> {
    return Object.fromEntries(this.store.entries());
  }

  clear(): void {
    this.store.clear();
  }
}
