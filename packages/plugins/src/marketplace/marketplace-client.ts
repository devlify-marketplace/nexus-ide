/**
 * @nexus/plugins — Marketplace Client
 *
 * REST client for the Nexus IDE Extension Marketplace API.
 * Supports search, browse, install-from-marketplace, ratings, and reviews.
 */

import { EventEmitter } from 'events';
import * as https from 'https';
import * as http from 'http';
import type {
  IMarketplacePlugin,
  IMarketplaceReview,
  IMarketplaceSearchParams,
  IMarketplaceSearchResult,
  IMarketplaceFeaturedResult,
} from './marketplace-types';

const DEFAULT_BASE_URL = 'https://marketplace.nexus-ide.dev/api/v1';

export class MarketplaceClient extends EventEmitter {
  private readonly _baseUrl: string;
  private readonly _timeout: number;

  constructor(baseUrl = DEFAULT_BASE_URL, timeoutMs = 10_000) {
    super();
    this._baseUrl = baseUrl.replace(/\/$/, '');
    this._timeout = timeoutMs;
  }

  // ── Search & Browse ─────────────────────────────────────────────────────────

  async search(params: IMarketplaceSearchParams = {}): Promise<IMarketplaceSearchResult> {
    const qs = new URLSearchParams();
    if (params.query)    qs.set('q',        params.query);
    if (params.category) qs.set('category', params.category);
    if (params.sortBy)   qs.set('sortBy',   params.sortBy);
    if (params.order)    qs.set('order',    params.order);
    if (params.page)     qs.set('page',     String(params.page));
    if (params.limit)    qs.set('limit',    String(params.limit ?? 20));
    if (params.featured) qs.set('featured', '1');
    if (params.trending) qs.set('trending', '1');

    return this._get<IMarketplaceSearchResult>(`/plugins?${qs.toString()}`);
  }

  async getFeatured(): Promise<IMarketplaceFeaturedResult> {
    return this._get<IMarketplaceFeaturedResult>('/plugins/featured');
  }

  async getPlugin(id: string): Promise<IMarketplacePlugin> {
    return this._get<IMarketplacePlugin>(`/plugins/${encodeURIComponent(id)}`);
  }

  async getReviews(pluginId: string, page = 1, limit = 20): Promise<IMarketplaceReview[]> {
    return this._get<IMarketplaceReview[]>(
      `/plugins/${encodeURIComponent(pluginId)}/reviews?page=${page}&limit=${limit}`,
    );
  }

  async submitRating(pluginId: string, rating: number, _authToken: string): Promise<void> {
    await this._post(`/plugins/${encodeURIComponent(pluginId)}/ratings`, { rating });
    this.emit('plugin:rated', { pluginId, rating });
  }

  async submitReview(pluginId: string, title: string, body: string, rating: number, _authToken: string): Promise<void> {
    await this._post(`/plugins/${encodeURIComponent(pluginId)}/reviews`, { title, body, rating });
  }

  // ── HTTP Helpers ─────────────────────────────────────────────────────────────

  private _get<T>(endpoint: string): Promise<T> {
    return new Promise((resolve, reject) => {
      const url = `${this._baseUrl}${endpoint}`;
      const mod = url.startsWith('https') ? https : http;
      const req = mod.get(url, { timeout: this._timeout }, (res) => {
        let body = '';
        res.on('data', (chunk: Buffer) => { body += chunk.toString(); });
        res.on('end', () => {
          try {
            resolve(JSON.parse(body) as T);
          } catch {
            reject(new Error(`Failed to parse response from ${endpoint}`));
          }
        });
      });
      req.on('error', reject);
      req.on('timeout', () => {
        req.destroy();
        reject(new Error(`Marketplace request to ${endpoint} timed out`));
      });
    });
  }

  private _post<T>(endpoint: string, body: unknown): Promise<T> {
    return new Promise((resolve, reject) => {
      const url = `${this._baseUrl}${endpoint}`;
      const payload = JSON.stringify(body);
      const parsedUrl = new URL(url);
      const mod = parsedUrl.protocol === 'https:' ? https : http;

      const req = mod.request({
        hostname: parsedUrl.hostname,
        port: parsedUrl.port,
        path: parsedUrl.pathname + parsedUrl.search,
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) },
        timeout: this._timeout,
      }, (res) => {
        let resp = '';
        res.on('data', (chunk: Buffer) => { resp += chunk.toString(); });
        res.on('end', () => {
          try { resolve(JSON.parse(resp) as T); } catch { resolve(undefined as T); }
        });
      });

      req.on('error', reject);
      req.on('timeout', () => { req.destroy(); reject(new Error(`POST to ${endpoint} timed out`)); });
      req.write(payload);
      req.end();
    });
  }
}
