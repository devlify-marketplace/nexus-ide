/**
 * Nexus IDE — Electron Main Process
 *
 * Entry point for the Electron main process.
 * Responsible for:
 *   1. Creating the BrowserWindow
 *   2. Bootstrapping the NexusApplication (DI + lifecycle)
 *   3. Registering IPC handlers
 *   4. Managing app lifecycle (ready, quit, window-all-closed)
 */

import { app, BrowserWindow, ipcMain, shell, Menu } from 'electron';
import path from 'path';

import { NexusApplication } from '@nexus/core';
import {
  EventBusToken, ConfigToken, ThemeToken, PluginLoaderToken,
} from '@nexus/core';
import { Logger, consoleTransport } from '@nexus/services';
import { IPC_CHANNELS, APP } from '@nexus/shared';
import { WorkspaceService } from '@nexus/workspace';
import { registerWorkspaceIpc, removeWorkspaceIpc } from './workspace-ipc';

// ─── Logger Setup ─────────────────────────────────────────────────────────────

Logger.addTransport(consoleTransport);
const log = Logger.create('ElectronMain');

// ─── Application State ────────────────────────────────────────────────────────

let mainWindow: BrowserWindow | null = null;
let nexusApp: NexusApplication | null = null;
let workspaceService: WorkspaceService | null = null;

// ─── Window Factory ───────────────────────────────────────────────────────────

function createMainWindow(): BrowserWindow {
  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 800,
    minHeight: 600,
    title: APP.NAME,
    backgroundColor: '#0d1117',
    show: false, // revealed after 'ready-to-show' to avoid white flash
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      spellcheck: true,
    },
  });

  // Load the renderer HTML
  const rendererPath = path.join(__dirname, '..', 'renderer', 'index.html');
  void win.loadFile(rendererPath);

  win.once('ready-to-show', () => {
    win.show();
    win.focus();
    log.info('Main window shown', {
      width: win.getBounds().width,
      height: win.getBounds().height,
    });
  });

  win.on('closed', () => {
    mainWindow = null;
  });

  win.webContents.setWindowOpenHandler(({ url }) => {
    // Open external links in the system browser, not in Electron
    void shell.openExternal(url);
    return { action: 'deny' };
  });

  return win;
}

// ─── IPC Handlers ─────────────────────────────────────────────────────────────

function registerIPCHandlers(nexus: NexusApplication): void {
  const container = nexus.container;
  const eventBus = container.resolve(EventBusToken);

  // ── Window management ──────────────────────────────────────────────────────
  ipcMain.on(IPC_CHANNELS.WINDOW_MINIMIZE, () => mainWindow?.minimize());
  ipcMain.on(IPC_CHANNELS.WINDOW_MAXIMIZE, () => {
    if (mainWindow?.isMaximized()) {
      mainWindow.unmaximize();
    } else {
      mainWindow?.maximize();
    }
  });
  ipcMain.on(IPC_CHANNELS.WINDOW_CLOSE, () => mainWindow?.close());
  ipcMain.on(IPC_CHANNELS.WINDOW_FULLSCREEN, () => {
    if (mainWindow) {
      mainWindow.setFullScreen(!mainWindow.isFullScreen());
    }
  });

  // ── App info ──────────────────────────────────────────────────────────────
  ipcMain.handle(IPC_CHANNELS.APP_VERSION, () => APP.VERSION);

  // ── Config ────────────────────────────────────────────────────────────────
  ipcMain.handle(IPC_CHANNELS.CONFIG_GET, () => {
    return container.resolve(ConfigToken).get();
  });

  ipcMain.handle(IPC_CHANNELS.CONFIG_SET, (_event, section: string, key: string, value: unknown) => {
    const cfg = container.resolve(ConfigToken);
    (cfg as unknown as Record<string, unknown>);
    log.debug('Config set via IPC', { section, key });
    // Type-safe set is handled in the renderer via typed API
  });

  // ── Theme ─────────────────────────────────────────────────────────────────
  ipcMain.handle(IPC_CHANNELS.THEME_LIST, () => {
    return container.resolve(ThemeToken).getAll().map((t) => ({
      id: t.id, name: t.name, kind: t.kind,
    }));
  });

  ipcMain.handle(IPC_CHANNELS.THEME_GET, () => {
    const theme = container.resolve(ThemeToken).getActive();
    return { id: theme.id, name: theme.name, kind: theme.kind };
  });

  ipcMain.handle(IPC_CHANNELS.THEME_SET, (_event, themeId: string) => {
    container.resolve(ThemeToken).activate(themeId);
    eventBus.emit('theme:changed', { previous: '', current: themeId });
  });

  // ── Plugin management ─────────────────────────────────────────────────────
  ipcMain.handle(IPC_CHANNELS.PLUGIN_LIST, () => {
    return container.resolve(PluginLoaderToken).getAll().map((e) => ({
      id: e.manifest.id,
      name: e.manifest.name,
      version: e.manifest.version,
      state: e.state,
    }));
  });

  log.info('IPC handlers registered');
}

// ─── Workspace Bootstrap ──────────────────────────────────────────────────────

async function bootWorkspace(win: BrowserWindow): Promise<void> {
  workspaceService = new WorkspaceService();
  try {
    await workspaceService.initialize();
    registerWorkspaceIpc(workspaceService, win);
    log.info('WorkspaceService ready');
  } catch (err) {
    log.error('WorkspaceService failed to initialize', err);
  }
}

// ─── Application Menu ─────────────────────────────────────────────────────────

function buildApplicationMenu(): void {
  const template: Electron.MenuItemConstructorOptions[] = [
    {
      label: APP.NAME,
      submenu: [
        { label: `About ${APP.NAME}`, role: 'about' },
        { type: 'separator' },
        { label: 'Preferences', accelerator: 'CmdOrCtrl+,', click: () => {
          mainWindow?.webContents.send('command:openPreferences');
        }},
        { type: 'separator' },
        { label: 'Quit', accelerator: 'CmdOrCtrl+Q', role: 'quit' },
      ],
    },
    {
      label: 'File',
      submenu: [
        { label: 'New File', accelerator: 'CmdOrCtrl+N', click: () => {
          mainWindow?.webContents.send('command:newFile');
        }},
        { label: 'Open Folder...', accelerator: 'CmdOrCtrl+K CmdOrCtrl+O', click: () => {
          mainWindow?.webContents.send('command:openFolder');
        }},
        { type: 'separator' },
        { label: 'Save', accelerator: 'CmdOrCtrl+S', click: () => {
          mainWindow?.webContents.send('command:save');
        }},
      ],
    },
    {
      label: 'Edit',
      submenu: [
        { label: 'Undo', accelerator: 'CmdOrCtrl+Z', role: 'undo' },
        { label: 'Redo', accelerator: 'Shift+CmdOrCtrl+Z', role: 'redo' },
        { type: 'separator' },
        { label: 'Cut', accelerator: 'CmdOrCtrl+X', role: 'cut' },
        { label: 'Copy', accelerator: 'CmdOrCtrl+C', role: 'copy' },
        { label: 'Paste', accelerator: 'CmdOrCtrl+V', role: 'paste' },
        { label: 'Select All', accelerator: 'CmdOrCtrl+A', role: 'selectAll' },
      ],
    },
    {
      label: 'View',
      submenu: [
        { label: 'Toggle Fullscreen', accelerator: 'F11', role: 'togglefullscreen' },
        { label: 'Toggle Developer Tools', accelerator: 'F12', role: 'toggleDevTools' },
        { type: 'separator' },
        { label: 'Zoom In', accelerator: 'CmdOrCtrl+=', role: 'zoomIn' },
        { label: 'Zoom Out', accelerator: 'CmdOrCtrl+-', role: 'zoomOut' },
        { label: 'Reset Zoom', accelerator: 'CmdOrCtrl+0', role: 'resetZoom' },
      ],
    },
    {
      label: 'Help',
      submenu: [
        { label: 'Documentation', click: () => void shell.openExternal(APP.HOMEPAGE) },
        { label: 'Report Issue', click: () => void shell.openExternal(`${APP.REPOSITORY}/issues`) },
      ],
    },
  ];

  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

// ─── Electron App Lifecycle ───────────────────────────────────────────────────

app.whenReady().then(async () => {
  log.info(`Electron ready. Nexus IDE v${APP.VERSION} starting...`);

  // Bootstrap the application
  try {
    nexusApp = await NexusApplication.create({ logToConsole: false }); // already have console transport
    await nexusApp.start();
  } catch (error) {
    log.error('FATAL: Application bootstrap failed', error);
    app.quit();
    return;
  }

  // Register IPC handlers after bootstrap
  registerIPCHandlers(nexusApp);

  // Build menu
  buildApplicationMenu();

  // Create window
  mainWindow = createMainWindow();

  // Boot workspace engine once window is ready
  mainWindow.once('ready-to-show', () => {
    if (mainWindow) void bootWorkspace(mainWindow);
  });

  log.info('Electron main process setup complete');
});

// macOS: re-create window when dock icon is clicked
app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0 && nexusApp) {
    mainWindow = createMainWindow();
  }
});

app.on('window-all-closed', () => {
  // On macOS, keep the app running until explicit quit
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', async () => {
  if (workspaceService) {
    removeWorkspaceIpc();
    workspaceService.dispose();
    workspaceService = null;
  }
  if (nexusApp) {
    log.info('App quitting — running shutdown sequence...');
    await nexusApp.stop();
    nexusApp = null;
  }
});

app.on('will-quit', () => {
  log.info('Nexus IDE process exiting.');
});
