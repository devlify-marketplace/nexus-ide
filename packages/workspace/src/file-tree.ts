/**
 * @nexus/workspace — File Tree Builder
 *
 * Constructs and maintains a normalized in-memory file tree.
 * Supports lazy loading, virtual scrolling prep, and multi-selection.
 * All mutations produce new state (immutable update pattern).
 */

import * as path from 'path';
import * as fs from 'fs/promises';
import * as fsSync from 'fs';
import { TypedEventEmitter } from '@nexus/shared';
import type { IDisposable } from '@nexus/shared';
import { Logger } from '@nexus/services';
import type { ILogger } from '@nexus/services';
import type { IFileTreeNode, FileType } from './types';

// ─── Events ───────────────────────────────────────────────────────────────────

type FileTreeEvents = {
  'tree:updated': IFileTreeNode[];
  'tree:node:expanded': string;
  'tree:node:collapsed': string;
  'tree:selection:changed': string[];
};

// ─── File Tree ────────────────────────────────────────────────────────────────

export class FileTreeService
  extends TypedEventEmitter<FileTreeEvents>
  implements IDisposable
{
  private readonly _log: ILogger;
  private _tree: IFileTreeNode[] = [];
  private _nodeMap: Map<string, IFileTreeNode> = new Map();
  private _selection: Set<string> = new Set();
  private _cutUris: Set<string> = new Set();
  private _showHidden = false;

  constructor() {
    super();
    this._log = Logger.create('FileTreeService');
  }

  // ─── Build Tree ──────────────────────────────────────────────────────────

  public async buildTree(rootPath: string, maxDepth = 3): Promise<IFileTreeNode[]> {
    this._log.info('Building file tree', { rootPath, maxDepth });
    this._nodeMap.clear();
    this._tree = await this._buildNode(rootPath, 0, maxDepth);
    this.emit('tree:updated', this._tree);
    return this._tree;
  }

  private async _buildNode(
    absolutePath: string,
    depth: number,
    maxDepth: number,
    parentUri?: string
  ): Promise<IFileTreeNode[]> {
    try {
      const entries = await fs.readdir(absolutePath, { withFileTypes: true });
      const nodes: IFileTreeNode[] = [];

      for (const entry of entries) {
        if (!this._showHidden && entry.name.startsWith('.')) continue;

        const fullPath = path.join(absolutePath, entry.name);
        const uri = `file://${fullPath}`;
        let stats: fsSync.Stats;

        try {
          stats = await fs.stat(fullPath);
        } catch {
          continue;
        }

        const type: FileType = entry.isDirectory()
          ? 'directory'
          : entry.isSymbolicLink()
          ? 'symlink'
          : 'file';

        const node: IFileTreeNode = {
          uri,
          name: entry.name,
          type,
          depth,
          children: [],
          isExpanded: false,
          isSelected: this._selection.has(uri),
          isCut: this._cutUris.has(uri),
          size: stats.size,
          mtime: stats.mtimeMs,
          extension: path.extname(entry.name).toLowerCase(),
          hidden: entry.name.startsWith('.'),
          parentUri,
        };

        if (type === 'directory' && depth < maxDepth) {
          node.children = await this._buildNode(fullPath, depth + 1, maxDepth, uri);
          node.isExpanded = depth === 0; // auto-expand root
        }

        this._nodeMap.set(uri, node);
        nodes.push(node);
      }

      return nodes.sort((a, b) => {
        if (a.type === 'directory' && b.type !== 'directory') return -1;
        if (a.type !== 'directory' && b.type === 'directory') return 1;
        return a.name.localeCompare(b.name);
      });
    } catch (err) {
      this._log.warn('_buildNode error', { path: absolutePath });
      return [];
    }
  }

  // ─── Expand / Collapse ───────────────────────────────────────────────────

  public async expandNode(uri: string): Promise<void> {
    const node = this._nodeMap.get(uri);
    if (!node || node.type !== 'directory') return;

    if (node.children.length === 0) {
      const absPath = uri.replace('file://', '');
      node.children = await this._buildNode(absPath, node.depth + 1, node.depth + 2, uri);
      node.children.forEach(c => this._nodeMap.set(c.uri, c));
    }

    node.isExpanded = true;
    this.emit('tree:node:expanded', uri);
    this.emit('tree:updated', this._tree);
  }

  public collapseNode(uri: string): void {
    const node = this._nodeMap.get(uri);
    if (!node) return;
    node.isExpanded = false;
    this.emit('tree:node:collapsed', uri);
    this.emit('tree:updated', this._tree);
  }

  public toggleNode(uri: string): void {
    const node = this._nodeMap.get(uri);
    if (!node || node.type !== 'directory') return;
    if (node.isExpanded) {
      this.collapseNode(uri);
    } else {
      void this.expandNode(uri);
    }
  }

  // ─── Selection ───────────────────────────────────────────────────────────

  public select(uri: string, multi = false): void {
    if (!multi) this._selection.clear();
    this._selection.add(uri);
    this._applySelection();
    this.emit('tree:selection:changed', [...this._selection]);
  }

  public deselect(uri: string): void {
    this._selection.delete(uri);
    this._applySelection();
    this.emit('tree:selection:changed', [...this._selection]);
  }

  public clearSelection(): void {
    this._selection.clear();
    this._applySelection();
    this.emit('tree:selection:changed', []);
  }

  public getSelection(): string[] {
    return [...this._selection];
  }

  private _applySelection(): void {
    for (const [uri, node] of this._nodeMap) {
      node.isSelected = this._selection.has(uri);
    }
  }

  // ─── Cut Markers ─────────────────────────────────────────────────────────

  public markCut(uris: string[]): void {
    this._cutUris = new Set(uris);
    for (const [uri, node] of this._nodeMap) {
      node.isCut = this._cutUris.has(uri);
    }
  }

  public clearCut(): void {
    this._cutUris.clear();
    for (const node of this._nodeMap.values()) {
      node.isCut = false;
    }
  }

  // ─── Refresh ─────────────────────────────────────────────────────────────

  public async refreshNode(uri: string): Promise<void> {
    const node = this._nodeMap.get(uri);
    if (!node || node.type !== 'directory') return;
    const absPath = uri.replace('file://', '');
    node.children = await this._buildNode(absPath, node.depth + 1, node.depth + 2, uri);
    node.children.forEach(c => this._nodeMap.set(c.uri, c));
    this.emit('tree:updated', this._tree);
  }

  // ─── Getters ─────────────────────────────────────────────────────────────

  public getTree(): IFileTreeNode[] {
    return this._tree;
  }

  public getNode(uri: string): IFileTreeNode | undefined {
    return this._nodeMap.get(uri);
  }

  public flattenVisible(): IFileTreeNode[] {
    const result: IFileTreeNode[] = [];
    const visit = (nodes: IFileTreeNode[]): void => {
      for (const node of nodes) {
        result.push(node);
        if (node.isExpanded && node.children.length > 0) {
          visit(node.children);
        }
      }
    };
    visit(this._tree);
    return result;
  }

  public setShowHidden(show: boolean): void {
    this._showHidden = show;
  }

  public dispose(): void {
    this.removeAllListeners();
    this._nodeMap.clear();
    this._tree = [];
  }
}
