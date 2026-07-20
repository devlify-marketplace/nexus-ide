/**
 * @nexus/shared — Constants
 *
 * Application-wide constants. These are compile-time values — never runtime computed.
 */
/** Nexus IDE application metadata. */
export declare const APP: {
    readonly NAME: "Nexus IDE";
    readonly SLUG: "nexus-ide";
    readonly VERSION: "1.0.0";
    readonly DESCRIPTION: "AI-Native Cross-Platform Integrated Development Environment";
    readonly HOMEPAGE: "https://nexus-ide.dev";
    readonly REPOSITORY: "https://github.com/nexus-team/nexus-ide";
    readonly AUTHOR: "Nexus Team";
    readonly LICENSE: "MIT";
};
/** Inter-process communication channel names. */
export declare const IPC_CHANNELS: {
    readonly WINDOW_MINIMIZE: "window:minimize";
    readonly WINDOW_MAXIMIZE: "window:maximize";
    readonly WINDOW_CLOSE: "window:close";
    readonly WINDOW_FULLSCREEN: "window:fullscreen";
    readonly WINDOW_READY: "window:ready";
    readonly APP_READY: "app:ready";
    readonly APP_BEFORE_QUIT: "app:before-quit";
    readonly APP_QUIT: "app:quit";
    readonly APP_VERSION: "app:version";
    readonly FS_READ_FILE: "fs:readFile";
    readonly FS_WRITE_FILE: "fs:writeFile";
    readonly FS_DELETE_FILE: "fs:deleteFile";
    readonly FS_LIST_DIR: "fs:listDir";
    readonly FS_WATCH_PATH: "fs:watchPath";
    readonly FS_UNWATCH_PATH: "fs:unwatchPath";
    readonly FS_FILE_CHANGED: "fs:fileChanged";
    readonly WORKSPACE_OPEN: "workspace:open";
    readonly WORKSPACE_CLOSE: "workspace:close";
    readonly WORKSPACE_GET_STATE: "workspace:getState";
    readonly EDITOR_OPEN_FILE: "editor:openFile";
    readonly EDITOR_SAVE_FILE: "editor:saveFile";
    readonly EDITOR_CLOSE_FILE: "editor:closeFile";
    readonly TERMINAL_CREATE: "terminal:create";
    readonly TERMINAL_DESTROY: "terminal:destroy";
    readonly TERMINAL_INPUT: "terminal:input";
    readonly TERMINAL_OUTPUT: "terminal:output";
    readonly TERMINAL_RESIZE: "terminal:resize";
    readonly GIT_STATUS: "git:status";
    readonly GIT_STAGE: "git:stage";
    readonly GIT_COMMIT: "git:commit";
    readonly GIT_PUSH: "git:push";
    readonly GIT_PULL: "git:pull";
    readonly AI_COMPLETION: "ai:completion";
    readonly AI_CHAT: "ai:chat";
    readonly AI_EXPLAIN: "ai:explain";
    readonly PLUGIN_INSTALL: "plugin:install";
    readonly PLUGIN_UNINSTALL: "plugin:uninstall";
    readonly PLUGIN_ENABLE: "plugin:enable";
    readonly PLUGIN_DISABLE: "plugin:disable";
    readonly PLUGIN_LIST: "plugin:list";
    readonly CONFIG_GET: "config:get";
    readonly CONFIG_SET: "config:set";
    readonly CONFIG_RESET: "config:reset";
    readonly THEME_GET: "theme:get";
    readonly THEME_SET: "theme:set";
    readonly THEME_LIST: "theme:list";
};
/** Default timing values in milliseconds. */
export declare const TIMING: {
    readonly DEBOUNCE_INPUT: 300;
    readonly DEBOUNCE_RESIZE: 100;
    readonly THROTTLE_SCROLL: 16;
    readonly AUTOSAVE_INTERVAL: 30000;
    readonly SESSION_PING_INTERVAL: 60000;
    readonly IPC_TIMEOUT: 10000;
    readonly AI_REQUEST_TIMEOUT: 30000;
    readonly TERMINAL_OUTPUT_BATCH: 50;
};
/** File system limits. */
export declare const LIMITS: {
    readonly MAX_FILE_SIZE_BYTES: number;
    readonly MAX_OPEN_EDITORS: 30;
    readonly MAX_TERMINAL_SESSIONS: 10;
    readonly MAX_RECENT_FILES: 50;
    readonly MAX_PLUGIN_BUNDLE_SIZE_BYTES: number;
    readonly MAX_AI_CONTEXT_TOKENS: 16000;
};
/** Storage / persistence keys. */
export declare const STORAGE_KEYS: {
    readonly RECENT_WORKSPACES: "nexus.recentWorkspaces";
    readonly RECENT_FILES: "nexus.recentFiles";
    readonly WINDOW_STATE: "nexus.windowState";
    readonly ACTIVE_THEME: "nexus.activeTheme";
    readonly EDITOR_STATE: "nexus.editorState";
    readonly USER_SETTINGS: "nexus.userSettings";
};
//# sourceMappingURL=constants.d.ts.map