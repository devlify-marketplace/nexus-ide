"use strict";
/**
 * @nexus/shared — Constants
 *
 * Application-wide constants. These are compile-time values — never runtime computed.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.STORAGE_KEYS = exports.LIMITS = exports.TIMING = exports.IPC_CHANNELS = exports.APP = void 0;
/** Nexus IDE application metadata. */
exports.APP = {
    NAME: 'Nexus IDE',
    SLUG: 'nexus-ide',
    VERSION: '1.0.0',
    DESCRIPTION: 'AI-Native Cross-Platform Integrated Development Environment',
    HOMEPAGE: 'https://nexus-ide.dev',
    REPOSITORY: 'https://github.com/nexus-team/nexus-ide',
    AUTHOR: 'Nexus Team',
    LICENSE: 'MIT',
};
/** Inter-process communication channel names. */
exports.IPC_CHANNELS = {
    // Window management
    WINDOW_MINIMIZE: 'window:minimize',
    WINDOW_MAXIMIZE: 'window:maximize',
    WINDOW_CLOSE: 'window:close',
    WINDOW_FULLSCREEN: 'window:fullscreen',
    WINDOW_READY: 'window:ready',
    // Application lifecycle
    APP_READY: 'app:ready',
    APP_BEFORE_QUIT: 'app:before-quit',
    APP_QUIT: 'app:quit',
    APP_VERSION: 'app:version',
    // File system
    FS_READ_FILE: 'fs:readFile',
    FS_WRITE_FILE: 'fs:writeFile',
    FS_DELETE_FILE: 'fs:deleteFile',
    FS_LIST_DIR: 'fs:listDir',
    FS_WATCH_PATH: 'fs:watchPath',
    FS_UNWATCH_PATH: 'fs:unwatchPath',
    FS_FILE_CHANGED: 'fs:fileChanged',
    // Workspace
    WORKSPACE_OPEN: 'workspace:open',
    WORKSPACE_CLOSE: 'workspace:close',
    WORKSPACE_GET_STATE: 'workspace:getState',
    // Editor
    EDITOR_OPEN_FILE: 'editor:openFile',
    EDITOR_SAVE_FILE: 'editor:saveFile',
    EDITOR_CLOSE_FILE: 'editor:closeFile',
    // Terminal
    TERMINAL_CREATE: 'terminal:create',
    TERMINAL_DESTROY: 'terminal:destroy',
    TERMINAL_INPUT: 'terminal:input',
    TERMINAL_OUTPUT: 'terminal:output',
    TERMINAL_RESIZE: 'terminal:resize',
    // Git
    GIT_STATUS: 'git:status',
    GIT_STAGE: 'git:stage',
    GIT_COMMIT: 'git:commit',
    GIT_PUSH: 'git:push',
    GIT_PULL: 'git:pull',
    // AI
    AI_COMPLETION: 'ai:completion',
    AI_CHAT: 'ai:chat',
    AI_EXPLAIN: 'ai:explain',
    // Plugin
    PLUGIN_INSTALL: 'plugin:install',
    PLUGIN_UNINSTALL: 'plugin:uninstall',
    PLUGIN_ENABLE: 'plugin:enable',
    PLUGIN_DISABLE: 'plugin:disable',
    PLUGIN_LIST: 'plugin:list',
    // Config
    CONFIG_GET: 'config:get',
    CONFIG_SET: 'config:set',
    CONFIG_RESET: 'config:reset',
    // Theme
    THEME_GET: 'theme:get',
    THEME_SET: 'theme:set',
    THEME_LIST: 'theme:list',
};
/** Default timing values in milliseconds. */
exports.TIMING = {
    DEBOUNCE_INPUT: 300,
    DEBOUNCE_RESIZE: 100,
    THROTTLE_SCROLL: 16, // ~60fps
    AUTOSAVE_INTERVAL: 30_000,
    SESSION_PING_INTERVAL: 60_000,
    IPC_TIMEOUT: 10_000,
    AI_REQUEST_TIMEOUT: 30_000,
    TERMINAL_OUTPUT_BATCH: 50,
};
/** File system limits. */
exports.LIMITS = {
    MAX_FILE_SIZE_BYTES: 10 * 1024 * 1024, // 10MB
    MAX_OPEN_EDITORS: 30,
    MAX_TERMINAL_SESSIONS: 10,
    MAX_RECENT_FILES: 50,
    MAX_PLUGIN_BUNDLE_SIZE_BYTES: 50 * 1024 * 1024, // 50MB
    MAX_AI_CONTEXT_TOKENS: 16_000,
};
/** Storage / persistence keys. */
exports.STORAGE_KEYS = {
    RECENT_WORKSPACES: 'nexus.recentWorkspaces',
    RECENT_FILES: 'nexus.recentFiles',
    WINDOW_STATE: 'nexus.windowState',
    ACTIVE_THEME: 'nexus.activeTheme',
    EDITOR_STATE: 'nexus.editorState',
    USER_SETTINGS: 'nexus.userSettings',
};
//# sourceMappingURL=constants.js.map