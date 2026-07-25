/**
 * @nexus/plugins — Marketplace Types
 *
 * DTOs for the Nexus IDE Extension Marketplace API.
 */

export interface IMarketplacePlugin {
  id: string;
  name: string;
  description: string;
  version: string;
  author: string;
  categories: string[];
  keywords: string[];
  downloads: number;
  rating: number;       // 0–5
  ratingCount: number;
  verified: boolean;
  featured: boolean;
  trending: boolean;
  iconUrl?: string;
  screenshotUrls?: string[];
  publishedAt: string;  // ISO date
  updatedAt: string;
  homepage?: string;
  repository?: string;
  license: string;
  nexusVersion: string;
  downloadUrl: string;
  manifestUrl: string;
  changelogUrl?: string;
}

export interface IMarketplaceReview {
  id: string;
  pluginId: string;
  userId: string;
  username: string;
  rating: number;       // 1–5
  title: string;
  body: string;
  createdAt: string;
  helpful: number;
}

export interface IMarketplaceSearchParams {
  query?: string;
  category?: string;
  sortBy?: 'downloads' | 'rating' | 'updated' | 'name';
  order?: 'asc' | 'desc';
  page?: number;
  limit?: number;
  featured?: boolean;
  trending?: boolean;
}

export interface IMarketplaceSearchResult {
  plugins: IMarketplacePlugin[];
  total: number;
  page: number;
  pages: number;
}

export interface IMarketplaceFeaturedResult {
  featured: IMarketplacePlugin[];
  trending: IMarketplacePlugin[];
  categories: Array<{ name: string; count: number }>;
}
