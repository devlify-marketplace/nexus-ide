/**
 * @nexus/marketplace — Marketplace Service & Catalog
 */

export type ItemType = 'plugin' | 'ai_agent' | 'template' | 'theme' | 'workflow';

export interface MarketplaceItem {
  id: string;
  name: string;
  type: ItemType;
  publisher: string;
  version: string;
  rating: number;
  downloads: number;
  isVerified: boolean;
}

export class MarketplaceService {
  private _items = new Map<string, MarketplaceItem>();

  registerItem(item: Omit<MarketplaceItem, 'downloads'>): MarketplaceItem {
    const fullItem: MarketplaceItem = { ...item, downloads: 0 };
    this._items.set(item.id, fullItem);
    return fullItem;
  }

  search(query: string, typeFilter?: ItemType): MarketplaceItem[] {
    const q = query.toLowerCase();
    return Array.from(this._items.values()).filter(item => {
      const matchesQuery = item.name.toLowerCase().includes(q) || item.publisher.toLowerCase().includes(q);
      const matchesType = typeFilter ? item.type === typeFilter : true;
      return matchesQuery && matchesType;
    });
  }
}
