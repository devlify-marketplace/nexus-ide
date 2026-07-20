/**
 * @nexus/git — Tag Service
 * Provides high‑level tag operations.
 */

import { GitService } from './git-service';
import { Logger } from '../utils/logger';

export class TagService {
  private readonly git: GitService;

  constructor(git?: GitService) {
    this.git = git ?? new GitService();
  }

  /** Create a new tag */
  async create(name: string, options: string[] = []): Promise<void> {
    Logger.info('Creating tag', { name, options });
    await this.git.createTag(name, options);
  }

  /** Delete an existing tag */
  async delete(name: string): Promise<void> {
    Logger.info('Deleting tag', { name });
    await this.git.deleteTag(name);
  }

  /** List all tags */
  async list(): Promise<string[]> {
    // simple‑git returns a TagResult with an array of tags
    // Use @ts-ignore as simple‑git typings may be missing
    // @ts-ignore
    const result = await (this.git as any)._git.tags();
    const tags: string[] = result.all || [];
    Logger.info('Fetched tags', { count: tags.length });
    return tags;
  }
}
