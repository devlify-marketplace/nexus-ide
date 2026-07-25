/**
 * @nexus/plugins — Plugin Manifest Model
 *
 * Complete static metadata for a Nexus IDE plugin.
 * Written to plugin.json at the root of every plugin package.
 */

import type { PluginCategory, PluginPermission } from './plugin-permission';

// ─── Plugin Manifest ──────────────────────────────────────────────────────────

export interface IPluginManifest {
  /** Unique reverse-domain identifier (e.g. "com.nexus.git-lens"). */
  readonly id: string;
  /** Human-readable display name. */
  readonly name: string;
  /** SemVer string. */
  readonly version: string;
  /** Short one-line description (<= 256 chars). */
  readonly description: string;
  /** Author name / org. */
  readonly author: string;
  /** Email address (optional). */
  readonly email?: string;
  /** SPDX license identifier. */
  readonly license: string;
  /** Canonical homepage URL. */
  readonly homepage?: string;
  /** Source-code repository URL. */
  readonly repository?: string;
  /** SemVer range for compatible Nexus IDE. */
  readonly nexusVersion: string;

  // ── Categorisation ────────────────────────────────────────────
  readonly categories: PluginCategory[];
  readonly keywords?: string[];

  // ── Dependencies ──────────────────────────────────────────────
  /** Plugin IDs this plugin depends on (must be loaded first). */
  readonly dependencies?: string[];
  /** Optional peer/soft dependencies. */
  readonly peerDependencies?: string[];

  // ── Entry Points ──────────────────────────────────────────────
  /** Relative path to the CommonJS entry module (e.g. "dist/index.js"). */
  readonly main: string;
  /** Optional browser/renderer entry point. */
  readonly browser?: string;
  /** Where this plugin runs. */
  readonly processTarget: 'main' | 'renderer' | 'both';

  // ── Permissions ───────────────────────────────────────────────
  readonly permissions?: PluginPermission[];

  // ── Activation Events ─────────────────────────────────────────
  /**
   * Conditions that trigger loading.
   * e.g. ["onLanguage:rust", "onCommand:git.status", "onStartup"]
   */
  readonly activationEvents?: string[];

  // ── Marketplace Metadata ──────────────────────────────────────
  /** Relative path to the plugin icon (128×128 PNG). */
  readonly icon?: string;
  /** Relative paths to screenshot images for the marketplace. */
  readonly screenshots?: string[];
  /** Relative path to CHANGELOG.md. */
  readonly changelog?: string;

  // ── Signing ───────────────────────────────────────────────────
  /** Base64-encoded digital signature of the package archive. */
  readonly signature?: string;
  /** Publisher certificate fingerprint (SHA-256). */
  readonly publisherCert?: string;

  // ── Capabilities ──────────────────────────────────────────────
  /** Contributes UI views, commands, keybindings, snippets, themes. */
  readonly contributes?: IPluginContributions;

  // ── Marketplace Stats (populated at install time) ─────────────
  readonly downloads?: number;
  readonly rating?: number;
  readonly ratingCount?: number;
}

// ─── Contributions ────────────────────────────────────────────────────────────

export interface IPluginContributions {
  commands?: ICommandContribution[];
  keybindings?: IKeybindingContribution[];
  snippets?: ISnippetContribution[];
  themes?: IThemeContribution[];
  languages?: ILanguageContribution[];
  grammars?: IGrammarContribution[];
  debugAdapters?: IDebugAdapterContribution[];
  viewContainers?: IViewContainerContribution[];
  views?: Record<string, IViewContribution[]>;
  menus?: Record<string, IMenuContribution[]>;
  configuration?: IConfigurationContribution;
}

export interface ICommandContribution {
  command: string;
  title: string;
  category?: string;
  icon?: string;
}

export interface IKeybindingContribution {
  command: string;
  key: string;
  mac?: string;
  when?: string;
}

export interface ISnippetContribution {
  language: string;
  path: string;
}

export interface IThemeContribution {
  id: string;
  label: string;
  uiTheme: 'vs' | 'vs-dark' | 'hc-black' | 'hc-light';
  path: string;
}

export interface ILanguageContribution {
  id: string;
  aliases?: string[];
  extensions?: string[];
  filenames?: string[];
  mimetypes?: string[];
}

export interface IGrammarContribution {
  language: string;
  scopeName: string;
  path: string;
}

export interface IDebugAdapterContribution {
  type: string;
  label: string;
  program: string;
  runtime?: string;
  languages?: string[];
}

export interface IViewContainerContribution {
  id: string;
  title: string;
  icon: string;
  where: 'sidebar' | 'panel';
}

export interface IViewContribution {
  id: string;
  name: string;
  when?: string;
}

export interface IMenuContribution {
  command: string;
  when?: string;
  group?: string;
}

export interface IConfigurationContribution {
  title: string;
  properties: Record<string, IConfigurationProperty>;
}

export interface IConfigurationProperty {
  type: 'string' | 'number' | 'boolean' | 'array' | 'object';
  default?: unknown;
  description: string;
  enum?: unknown[];
  enumDescriptions?: string[];
}
