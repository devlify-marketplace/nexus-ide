/**
 * @nexus/config — Configuration Schema
 *
 * Defines the full shape of Nexus IDE's user and system configuration.
 * All fields have sensible defaults. The schema is the single source of truth.
 */

// ─── Sub-schemas ──────────────────────────────────────────────────────────────

export interface IEditorConfig {
  /** Font family for the code editor. */
  fontFamily: string;
  /** Font size in pixels. */
  fontSize: number;
  /** Line height multiplier. */
  lineHeight: number;
  /** Tab size (spaces). */
  tabSize: number;
  /** Use spaces instead of tabs. */
  insertSpaces: boolean;
  /** Wrap long lines. */
  wordWrap: 'off' | 'on' | 'wordWrapColumn' | 'bounded';
  /** Auto-save delay in ms. 0 = off. */
  autoSaveDelayMs: number;
  /** Show minimap. */
  minimap: boolean;
  /** Render whitespace characters. */
  renderWhitespace: 'none' | 'boundary' | 'selection' | 'trailing' | 'all';
  /** Show line numbers. */
  lineNumbers: 'off' | 'on' | 'relative' | 'interval';
  /** Enable bracket pair colorization. */
  bracketPairColorization: boolean;
  /** Enable sticky scroll (scope headers). */
  stickyScroll: boolean;
  /** Cursor style. */
  cursorStyle: 'line' | 'block' | 'underline' | 'line-thin' | 'block-outline';
  /** Cursor blink animation. */
  cursorBlinking: 'blink' | 'smooth' | 'phase' | 'expand' | 'solid';
}

export interface ITerminalConfig {
  /** Shell executable path. Empty string = auto-detect. */
  shell: string;
  /** Shell arguments. */
  shellArgs: string[];
  /** Font family for the terminal. */
  fontFamily: string;
  /** Font size in pixels. */
  fontSize: number;
  /** Number of scrollback lines. */
  scrollback: number;
  /** Cursor style. */
  cursorStyle: 'block' | 'underline' | 'bar';
  /** Copy on selection. */
  copyOnSelection: boolean;
  /** Terminal theme preset name. */
  theme: string;
}

export interface IAIConfig {
  /** Active AI provider ID. */
  provider: 'openai' | 'anthropic' | 'google' | 'local' | 'none';
  /** API key (encrypted at rest). Never logged. */
  apiKey?: string;
  /** Model identifier. */
  model: string;
  /** Temperature (0–1). */
  temperature: number;
  /** Max tokens for completions. */
  maxTokens: number;
  /** Enable inline completions. */
  inlineCompletions: boolean;
  /** Enable AI chat panel. */
  chatEnabled: boolean;
  /** Custom base URL for local/self-hosted models. */
  baseUrl?: string;
}

export interface IGitConfig {
  /** Auto-fetch interval in seconds. 0 = off. */
  autoFetchIntervalSeconds: number;
  /** Confirm before destructive git operations. */
  confirmDestructive: boolean;
  /** Default branch name for new repos. */
  defaultBranch: string;
  /** Enable inline blame annotations. */
  blame: boolean;
  /** Enable gutter decorations for changed lines. */
  decorations: boolean;
}

export interface IWorkspaceConfig {
  /** Whether to restore previous workspace on launch. */
  restoreOnStartup: boolean;
  /** Glob patterns to exclude from file explorer. */
  excludePatterns: string[];
  /** Enable file system watcher. */
  watchFiles: boolean;
  /** Compact folders in the explorer (collapse single-child dirs). */
  compactFolders: boolean;
}

export interface IAppearanceConfig {
  /** Active theme ID. */
  theme: string;
  /** UI zoom level (1.0 = 100%). */
  zoom: number;
  /** Show activity bar. */
  activityBar: boolean;
  /** Show status bar. */
  statusBar: boolean;
  /** Show breadcrumbs. */
  breadcrumbs: boolean;
  /** Sidebar position. */
  sidebarPosition: 'left' | 'right';
  /** Panel position (terminal/output/etc). */
  panelPosition: 'bottom' | 'right';
  /** Enable animations and transitions. */
  animations: boolean;
}

export interface ITelemetryConfig {
  /** Whether the user has opted in to telemetry. */
  enabled: boolean;
  /** Whether crash reports are sent. */
  crashReports: boolean;
}

// ─── Root Config ──────────────────────────────────────────────────────────────

export interface INexusConfig {
  /** Config schema version — used for migrations. */
  schemaVersion: number;
  editor: IEditorConfig;
  terminal: ITerminalConfig;
  ai: IAIConfig;
  git: IGitConfig;
  workspace: IWorkspaceConfig;
  appearance: IAppearanceConfig;
  telemetry: ITelemetryConfig;
}

// ─── Default Configuration ────────────────────────────────────────────────────

export const DEFAULT_CONFIG: Readonly<INexusConfig> = Object.freeze({
  schemaVersion: 1,
  editor: {
    fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace",
    fontSize: 14,
    lineHeight: 1.6,
    tabSize: 2,
    insertSpaces: true,
    wordWrap: 'off' as 'off' | 'on' | 'wordWrapColumn' | 'bounded',
    autoSaveDelayMs: 1000,
    minimap: true,
    renderWhitespace: 'selection' as 'none' | 'boundary' | 'selection' | 'trailing' | 'all',
    lineNumbers: 'on' as 'off' | 'on' | 'relative' | 'interval',
    bracketPairColorization: true,
    stickyScroll: true,
    cursorStyle: 'line' as 'line' | 'block' | 'underline' | 'line-thin' | 'block-outline',
    cursorBlinking: 'smooth' as 'blink' | 'smooth' | 'phase' | 'expand' | 'solid',
  },
  terminal: {
    shell: '',
    shellArgs: [],
    fontFamily: "'JetBrains Mono', monospace",
    fontSize: 13,
    scrollback: 10000,
    cursorStyle: 'bar' as 'block' | 'underline' | 'bar',
    copyOnSelection: true,
    theme: 'nexus-dark',
  },
  ai: {
    provider: 'none' as 'openai' | 'anthropic' | 'google' | 'local' | 'none',
    model: '',
    temperature: 0.3,
    maxTokens: 4096,
    inlineCompletions: false,
    chatEnabled: true,
  },
  git: {
    autoFetchIntervalSeconds: 180,
    confirmDestructive: true,
    defaultBranch: 'main',
    blame: true,
    decorations: true,
  },
  workspace: {
    restoreOnStartup: true,
    excludePatterns: ['**/node_modules/**', '**/.git/**', '**/dist/**', '**/.next/**'],
    watchFiles: true,
    compactFolders: true,
  },
  appearance: {
    theme: 'nexus-dark',
    zoom: 1.0,
    activityBar: true,
    statusBar: true,
    breadcrumbs: true,
    sidebarPosition: 'left' as 'left' | 'right',
    panelPosition: 'bottom' as 'bottom' | 'right',
    animations: true,
  },
  telemetry: {
    enabled: false,
    crashReports: false,
  },
});
