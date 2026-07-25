/**
 * @nexus/ai — VectorDbService
 * Thin wrapper around the Qdrant REST client for storing and querying
 * vector embeddings used by MemoryService and SemanticSearchService.
 */

import { QdrantClient } from '@qdrant/js-client-rest';
import { Logger } from '../utils/logger';

export interface VectorPoint {
  id: string | number;
  vector: number[];
  payload?: Record<string, any>;
}

export interface SearchResult {
  id: string | number;
  score: number;
  payload?: Record<string, any>;
}

export class VectorDbService {
  private readonly _client: QdrantClient;
  private readonly _url: string;

  constructor() {
    this._url = process.env.QDRANT_URL ?? 'http://localhost:6333';
    this._client = new QdrantClient({ url: this._url });
    Logger.info('VectorDbService initialized', { url: this._url });
  }

  /**
   * Ensure a named collection exists.
   * If it already exists the call is a no-op.
   */
  async ensureCollection(name: string, vectorSize: number): Promise<void> {
    try {
      await this._client.getCollection(name);
      Logger.info('VectorDbService: collection exists', { name });
    } catch {
      await this._client.createCollection(name, {
        vectors: { size: vectorSize, distance: 'Cosine' },
      });
      Logger.info('VectorDbService: created collection', { name, vectorSize });
    }
  }

  /**
   * Upsert a batch of vector points into a collection.
   */
  async upsert(collection: string, points: VectorPoint[]): Promise<void> {
    await this._client.upsert(collection, {
      wait: true,
      points: points.map((p) => ({
        id: p.id,
        vector: p.vector,
        payload: p.payload ?? {},
      })),
    });
    Logger.info('VectorDbService: upserted points', { collection, count: points.length });
  }

  /**
   * Search for the top-k nearest vectors in a collection.
   */
  async search(collection: string, vector: number[], topK = 5): Promise<SearchResult[]> {
    const results = await this._client.search(collection, {
      vector,
      limit: topK,
      with_payload: true,
    });
    Logger.info('VectorDbService: search complete', { collection, topK, hits: results.length });
    return results.map((r) => ({
      id: r.id,
      score: r.score,
      payload: r.payload as Record<string, any> | undefined,
    }));
  }

  /**
   * Delete points by ID from a collection.
   */
  async delete(collection: string, ids: Array<string | number>): Promise<void> {
    await this._client.delete(collection, {
      wait: true,
      points: ids,
    });
    Logger.info('VectorDbService: deleted points', { collection, ids });
  }

  /**
   * Drop an entire collection.
   */
  async dropCollection(name: string): Promise<void> {
    await this._client.deleteCollection(name);
    Logger.info('VectorDbService: dropped collection', { name });
  }
}
