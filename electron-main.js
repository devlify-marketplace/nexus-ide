const { app, BrowserWindow, Menu, shell, dialog, ipcMain } = require('electron');
const path = require('path');
const { spawn } = require('child_process');
const http = require('http');

let mainWindow = null;
let backendProcess = null;
const PORT = 8089;
const BACKEND_URL = `http://localhost:${PORT}`;

// ─── Start the Express backend ────────────────────
function startBackend() {
  const serverPath = path.join(__dirname, 'server.js');
  backendProcess = spawn('node', [serverPath], {
    cwd: __dirname,
    env: { ...process.env },
    stdio: ['ignore', 'pipe', 'pipe']
  });
  backendProcess.stdout.on('data', d => process.stdout.write('[Backend] ' + d));
  backendProcess.stderr.on('data', d => process.stderr.write('[Backend] ' + d));
  backendProcess.on('exit', code => console.log(`[Backend] Exited with code ${code}`));
}

// ─── Poll until backend is ready ─────────────────
function waitForBackend(retries = 20) {
  return new Promise((resolve, reject) => {
    const check = (remaining) => {
      if (remaining === 0) { reject(new Error('Backend did not start in time')); return; }
      http.get(BACKEND_URL, () => resolve()).on('error', () => {
        setTimeout(() => check(remaining - 1), 500);
      });
    };
    check(retries);
  });
}

// ─── Build the native menu ────────────────────────
function buildMenu() {
  const template = [
    {
      label: 'File',
      submenu: [
        { label: 'New File',      accelerator: 'CmdOrCtrl+N', click: () => mainWindow.webContents.executeJavaScript("document.getElementById('new-file-btn').click()") },
        { label: 'Save',          accelerator: 'CmdOrCtrl+S', click: () => mainWindow.webContents.executeJavaScript("saveCurrentFile()") },
        { type: 'separator' },
        { label: 'Open Folder…',  accelerator: 'CmdOrCtrl+K CmdOrCtrl+O', click: openFolderDialog },
        { type: 'separator' },
        { role: 'quit' }
      ]
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' }, { role: 'redo' }, { type: 'separator' },
        { role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { role: 'selectAll' }
      ]
    },
    {
      label: 'View',
      submenu: [
        { role: 'reload' }, { role: 'forceReload' }, { role: 'toggleDevTools' },
        { type: 'separator' },
        { label: 'Toggle Full Screen', role: 'togglefullscreen' },
        { label: 'Zoom In',  role: 'zoomIn' },
        { label: 'Zoom Out', role: 'zoomOut' },
        { label: 'Reset Zoom', role: 'resetZoom' }
      ]
    },
    {
      label: 'Run',
      submenu: [
        { label: 'Run File (Node.js)', accelerator: 'F5', click: () => mainWindow.webContents.executeJavaScript("document.getElementById('debug-run-btn')?.click()") },
        { label: 'Start Debugger',    accelerator: 'F9', click: () => mainWindow.webContents.executeJavaScript("document.getElementById('debug-start-btn')?.click()") },
        { label: 'Stop Process',      accelerator: 'Shift+F5', click: () => mainWindow.webContents.executeJavaScript("document.getElementById('debug-stop-btn')?.click()") }
      ]
    },
    {
      label: 'Help',
      submenu: [
        { label: 'Nexus IDE on GitHub', click: () => shell.openExternal('https://github.com') },
        { label: 'About Nexus IDE', click: () => dialog.showMessageBox(mainWindow, {
          title: 'Nexus IDE', message: 'Nexus IDE', detail: 'Version 1.0.0\nAI-Native Cross-Platform IDE\nPhases 1–11 Complete', type: 'info'
        }) }
      ]
    }
  ];
  return Menu.buildFromTemplate(template);
}

async function openFolderDialog() {
  const result = await dialog.showOpenDialog(mainWindow, { properties: ['openDirectory'] });
  if (!result.canceled && result.filePaths[0]) {
    const chosen = result.filePaths[0];
    mainWindow.webContents.executeJavaScript(`
      fetch('/api/workspace/switch', {
        method: 'POST', headers: {'Content-Type':'application/json'},
        body: JSON.stringify({ workspacePath: '${chosen.replace(/\\/g, '\\\\')}' })
      }).then(r => r.json()).then(d => { if(d.success){ loadWorkspace(); loadGitStatus(); loadWorkspaceHistory(); }});
    `);
  }
}

// ─── Create the main window ───────────────────────
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 900,
    minHeight: 600,
    backgroundColor: '#0d1117',
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'hidden',
    frame: process.platform !== 'linux',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    },
    icon: path.join(__dirname, 'icon.png')
  });

  mainWindow.loadURL(BACKEND_URL);
  Menu.setApplicationMenu(buildMenu());

  mainWindow.on('closed', () => { mainWindow = null; });
}

// ─── App lifecycle ────────────────────────────────
app.whenReady().then(async () => {
  startBackend();
  try {
    await waitForBackend();
    createWindow();
  } catch (err) {
    dialog.showErrorBox('Nexus IDE — Startup Error', err.message);
    app.quit();
  }
});

app.on('window-all-closed', () => {
  if (backendProcess) backendProcess.kill();
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

app.on('before-quit', () => {
  if (backendProcess) backendProcess.kill();
});
