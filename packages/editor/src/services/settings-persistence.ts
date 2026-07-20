/**
 * @nexus/editor — Settings Persistence Service
 */

import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import { IEditorSettings } from '../models';
import { DEFAULT_SETTINGS } from '../core';

export class SettingsPersistenceService {
  private readonly _filePath: string;

  constructor(customFilePath?: string) {
    if (customFilePath) {
      this._filePath = customFilePath;
    } else {
      const homeDir = os.homedir();
      this._filePath = path.join(homeDir, '.nexus', 'editor-settings.json');
    }
  }

  /** Loads persisted settings from disk, falling back to defaults if not found or corrupted */
  public load(): IEditorSettings {
    try {
      if (!fs.existsSync(this._filePath)) {
        this.save(DEFAULT_SETTINGS);
        return { ...DEFAULT_SETTINGS };
      }
      const data = fs.readFileSync(this._filePath, 'utf8');
      const parsed = JSON.parse(data);
      return { ...DEFAULT_SETTINGS, ...parsed };
    } catch (err) {
      console.error('[Editor] Failed to load settings, using defaults:', err);
      return { ...DEFAULT_SETTINGS };
    }
  }

  /** Saves the current editor settings to disk */
  public save(settings: IEditorSettings): void {
    try {
      const dir = path.dirname(this._filePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      fs.writeFileSync(this._filePath, JSON.stringify(settings, null, 2), 'utf8');
    } catch (err) {
      console.error('[Editor] Failed to persist settings:', err);
      throw new Error(`Permission denied or disk full: cannot save editor settings.`);
    }
  }

  /** Delete settings file (primarily for testing cleanup) */
  public clean(): void {
    try {
      if (fs.existsSync(this._filePath)) {
        fs.unlinkSync(this._filePath);
      }
    } catch {}
  }
}
