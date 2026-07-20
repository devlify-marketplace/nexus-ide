/**
 * @nexus/theme — Theme Engine
 *
 * Manages theme registration, activation, and CSS variable injection.
 * Supports built-in and third-party plugin themes.
 */

import { TypedEventEmitter } from '@nexus/shared';
import type { IDisposable } from '@nexus/shared';
import { Logger } from '@nexus/services';
import type { ILogger } from '@nexus/services';
import { BUILT_IN_THEMES } from './themes';
import type { ITheme, IThemeTokens } from './themes';

// ─── Types ────────────────────────────────────────────────────────────────────

type ThemeEvents = {
  'theme:changed': { previous: string; current: string };
  'theme:registered': ITheme;
};

// ─── Theme Engine ─────────────────────────────────────────────────────────────

export class ThemeEngine extends TypedEventEmitter<ThemeEvents> implements IDisposable {
  private readonly _log: ILogger;
  private readonly _registry: Map<string, ITheme> = new Map();
  private _activeThemeId: string;

  constructor(defaultThemeId = 'nexus-dark') {
    super();
    this._log = Logger.create('ThemeEngine');
    this._activeThemeId = defaultThemeId;

    // Register all built-in themes
    for (const theme of Object.values(BUILT_IN_THEMES)) {
      this._registry.set(theme.id, theme);
    }

    this._log.info('ThemeEngine initialized', { defaultTheme: defaultThemeId });
  }

  /**
   * Registers a custom theme (e.g., from a plugin).
   * Throws if a theme with the same ID is already registered.
   */
  public register(theme: ITheme): IDisposable {
    if (this._registry.has(theme.id)) {
      throw new Error(`Theme '${theme.id}' is already registered`);
    }
    this._registry.set(theme.id, theme);
    this._log.debug('Theme registered', { id: theme.id, name: theme.name });
    this.emit('theme:registered', theme);

    return {
      dispose: () => {
        this._registry.delete(theme.id);
        this._log.debug('Theme unregistered', { id: theme.id });
      },
    };
  }

  /**
   * Activates a theme by ID.
   */
  public activate(themeId: string): void {
    if (!this._registry.has(themeId)) {
      throw new Error(`Theme '${themeId}' is not registered`);
    }

    const previous = this._activeThemeId;
    this._activeThemeId = themeId;

    this._log.info('Theme activated', { themeId, previous });
    this.emit('theme:changed', { previous, current: themeId });
  }

  /**
   * Returns the currently active theme.
   */
  public getActive(): ITheme {
    const theme = this._registry.get(this._activeThemeId);
    if (!theme) {
      // Fallback to nexus-dark — should never happen in practice
      return BUILT_IN_THEMES['nexus-dark']!;
    }
    return theme;
  }

  /**
   * Returns all registered themes.
   */
  public getAll(): ITheme[] {
    return [...this._registry.values()];
  }

  /**
   * Looks up a theme by ID.
   */
  public getById(id: string): ITheme | undefined {
    return this._registry.get(id);
  }

  /**
   * Converts the active theme's tokens into a flat CSS custom properties object.
   * This is injected into the document root in the renderer process.
   */
  public toCSSVariables(theme?: ITheme): Record<string, string> {
    const t = theme ?? this.getActive();
    const tokens = t.tokens;
    const vars: Record<string, string> = {};

    const flatten = (obj: Record<string, unknown>, prefix: string): void => {
      for (const [key, value] of Object.entries(obj)) {
        const varName = `--nexus-${prefix}${prefix ? '-' : ''}${key.replace(/([A-Z])/g, '-$1').toLowerCase()}`;
        if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
          flatten(value as Record<string, unknown>, `${prefix}${prefix ? '-' : ''}${key}`);
        } else if (typeof value === 'string') {
          vars[varName] = value;
        }
      }
    };

    flatten(tokens as unknown as Record<string, unknown>, '');
    return vars;
  }

  /**
   * Generates a CSS `:root { }` block string from the active theme.
   * Used by the renderer to apply theme tokens globally.
   */
  public generateRootCSS(theme?: ITheme): string {
    const vars = this.toCSSVariables(theme);
    const declarations = Object.entries(vars)
      .map(([key, value]) => `  ${key}: ${value};`)
      .join('\n');
    return `:root {\n${declarations}\n}`;
  }

  public dispose(): void {
    this.removeAllListeners();
  }
}

export type { ITheme, IThemeTokens };
