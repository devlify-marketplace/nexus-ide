/**
 * @nexus/assets — Asset Registry
 *
 * Central registry for static asset paths. All assets are referenced
 * by key, never by hard-coded paths, enabling easy path remapping
 * across platforms and build configurations.
 */

// ─── Asset Registry ────────────────────────────────────────────────────────

export type AssetKey =
  | 'icon.app'
  | 'icon.file.default'
  | 'icon.file.typescript'
  | 'icon.file.javascript'
  | 'icon.file.json'
  | 'icon.file.markdown'
  | 'icon.file.html'
  | 'icon.file.css'
  | 'icon.folder.closed'
  | 'icon.folder.open'
  | 'icon.activity.explorer'
  | 'icon.activity.search'
  | 'icon.activity.git'
  | 'icon.activity.debug'
  | 'icon.activity.extensions'
  | 'icon.activity.ai';

export interface IAssetDescriptor {
  key: AssetKey;
  path: string;
  type: 'svg' | 'png' | 'webp' | 'gif' | 'font';
  description: string;
}

/** Phase 1: placeholder registry — real assets added in Phase 2. */
export const ASSET_REGISTRY: Record<AssetKey, IAssetDescriptor> = {
  'icon.app': {
    key: 'icon.app', path: 'assets/icons/app.png',
    type: 'png', description: 'Nexus IDE application icon',
  },
  'icon.file.default': {
    key: 'icon.file.default', path: 'assets/icons/file.svg',
    type: 'svg', description: 'Default file icon',
  },
  'icon.file.typescript': {
    key: 'icon.file.typescript', path: 'assets/icons/file-ts.svg',
    type: 'svg', description: 'TypeScript file icon',
  },
  'icon.file.javascript': {
    key: 'icon.file.javascript', path: 'assets/icons/file-js.svg',
    type: 'svg', description: 'JavaScript file icon',
  },
  'icon.file.json': {
    key: 'icon.file.json', path: 'assets/icons/file-json.svg',
    type: 'svg', description: 'JSON file icon',
  },
  'icon.file.markdown': {
    key: 'icon.file.markdown', path: 'assets/icons/file-md.svg',
    type: 'svg', description: 'Markdown file icon',
  },
  'icon.file.html': {
    key: 'icon.file.html', path: 'assets/icons/file-html.svg',
    type: 'svg', description: 'HTML file icon',
  },
  'icon.file.css': {
    key: 'icon.file.css', path: 'assets/icons/file-css.svg',
    type: 'svg', description: 'CSS file icon',
  },
  'icon.folder.closed': {
    key: 'icon.folder.closed', path: 'assets/icons/folder.svg',
    type: 'svg', description: 'Closed folder icon',
  },
  'icon.folder.open': {
    key: 'icon.folder.open', path: 'assets/icons/folder-open.svg',
    type: 'svg', description: 'Open folder icon',
  },
  'icon.activity.explorer': {
    key: 'icon.activity.explorer', path: 'assets/icons/activity-explorer.svg',
    type: 'svg', description: 'File explorer activity bar icon',
  },
  'icon.activity.search': {
    key: 'icon.activity.search', path: 'assets/icons/activity-search.svg',
    type: 'svg', description: 'Search activity bar icon',
  },
  'icon.activity.git': {
    key: 'icon.activity.git', path: 'assets/icons/activity-git.svg',
    type: 'svg', description: 'Git activity bar icon',
  },
  'icon.activity.debug': {
    key: 'icon.activity.debug', path: 'assets/icons/activity-debug.svg',
    type: 'svg', description: 'Debug activity bar icon',
  },
  'icon.activity.extensions': {
    key: 'icon.activity.extensions', path: 'assets/icons/activity-extensions.svg',
    type: 'svg', description: 'Extensions activity bar icon',
  },
  'icon.activity.ai': {
    key: 'icon.activity.ai', path: 'assets/icons/activity-ai.svg',
    type: 'svg', description: 'AI assistant activity bar icon',
  },
};

/** Returns the path for a given asset key. */
export const getAssetPath = (key: AssetKey, basePath = ''): string =>
  `${basePath}${ASSET_REGISTRY[key].path}`;
