/**
 * @nexus/config — Configuration Manager
 *
 * Responsible for loading, merging, validating, and persisting user configuration.
 * Emits change events when values are updated, enabling reactive components.
 */

import { TypedEventEmitter, deepMerge, deepClone, deepFreeze } from '@nexus/shared';
import type { IDisposable } from '@nexus/shared';
import { Logger } from '@nexus/services';
import type { ILogger } from '@nexus/services';
import { DEFAULT_CONFIG } from './schema';
import type { INexusConfig } from './schema';

// ─── Types ────────────────────────────────────────────────────────────────────

type ConfigEvents = {
  'config:changed': { key: string; oldValue: unknown; newValue: unknown };
  'config:loaded': INexusConfig;
  'config:reset': void;
};

/**
 * A path into the config tree (e.g., 'editor.fontSize').
 * Phase 1: simple dot-notation string paths.
 */
export type ConfigPath = string;

// ─── Configuration Manager ───────────────────────────────────────────────────

export class ConfigurationManager
  extends TypedEventEmitter<ConfigEvents>
  implements IDisposable
{
  private _config: INexusConfig;
  private readonly _log: ILogger;

  constructor() {
    super();
    this._config = deepClone(DEFAULT_CONFIG);
    this._log = Logger.create('ConfigurationManager');
  }

  /**
   * Loads configuration from a plain object (e.g., parsed from disk).
   * Deep-merges with defaults, so partial configs are safe.
   */
  public load(raw: Partial<INexusConfig>): void {
    this._log.info('Loading configuration');
    const merged = deepMerge(deepClone(DEFAULT_CONFIG), raw as Record<string, unknown>) as INexusConfig;
    this._config = merged;
    this.emit('config:loaded', this._config);
    this._log.info('Configuration loaded successfully');
  }

  /**
   * Returns a deep-frozen snapshot of the current configuration.
   */
  public get(): Readonly<INexusConfig> {
    return deepFreeze(deepClone(this._config)) as Readonly<INexusConfig>;
  }

  /**
   * Returns a specific top-level section.
   */
  public getSection<K extends keyof INexusConfig>(section: K): Readonly<INexusConfig[K]> {
    return Object.freeze(deepClone(this._config[section]));
  }

  /**
   * Updates a configuration path with a new value.
   * Only supports one level of nesting (section.key) in Phase 1.
   */
  public set<K extends keyof INexusConfig, SK extends keyof INexusConfig[K]>(
    section: K,
    key: SK,
    value: INexusConfig[K][SK]
  ): void {
    const oldValue = this._config[section][key];
    if (oldValue === value) {
      return;
    }

    const updatedSection = {
      ...(this._config[section] as any),
      [key]: value,
    };

    this._config = {
      ...this._config,
      [section]: updatedSection,
    };

    const configPath = `${String(section)}.${String(key)}`;
    this._log.debug(`Config changed: ${configPath}`, {
      key: configPath,
      oldValue: String(oldValue),
      newValue: String(value),
    });

    this.emit('config:changed', { key: configPath, oldValue, newValue: value });
  }

  /**
   * Resets the entire configuration back to factory defaults.
   */
  public reset(): void {
    this._log.warn('Resetting configuration to defaults');
    this._config = deepClone(DEFAULT_CONFIG);
    this.emit('config:reset');
  }

  /**
   * Serializes the current config for persistence (e.g., writing to disk).
   */
  public serialize(): string {
    return JSON.stringify(this._config, null, 2);
  }

  public dispose(): void {
    this.removeAllListeners();
  }
}
