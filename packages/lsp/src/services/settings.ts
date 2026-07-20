/**
 * @nexus/lsp — LSP Settings Persistence
 *
 * Saves and loads LSP-specific settings to/from a JSON file.
 */

import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import { DEFAULT_LSP_SETTINGS, ILspSettings } from '../models';

const DEFAULT_FILE = path.join(os.homedir(), '.nexus', 'lsp-settings.json');

export class LspSettingsService {
  private readonly _filePath: string;

  constructor(filePath?: string) {
    this._filePath = filePath ?? DEFAULT_FILE;
  }

  /** Load settings from disk. Falls back to defaults if missing or corrupt. */
  public load(): ILspSettings {
    try {
      if (fs.existsSync(this._filePath)) {
        const raw = fs.readFileSync(this._filePath, 'utf8');
        return { ...DEFAULT_LSP_SETTINGS, ...JSON.parse(raw) } as ILspSettings;
      }
    } catch { /* ignore — return defaults */ }
    return { ...DEFAULT_LSP_SETTINGS };
  }

  /** Persist settings to disk. Creates parent dirs if needed. */
  public save(settings: ILspSettings): void {
    try {
      const dir = path.dirname(this._filePath);
      if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(this._filePath, JSON.stringify(settings, null, 2), 'utf8');
    } catch { /* best-effort */ }
  }

  /** Delete the settings file (used in testing). */
  public clean(): void {
    try { if (fs.existsSync(this._filePath)) fs.unlinkSync(this._filePath); } catch { /* ignore */ }
  }
}
