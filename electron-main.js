/**
 * Nexus IDE — Root Electron Bootstrap Shim
 *
 * This file is the `main` entry for Electron at the repo root.
 * It delegates to the compiled TypeScript output in apps/desktop/dist/main/index.js.
 *
 * Build first:  npm run build --workspace=apps/desktop
 * Then run:     npm run electron   (or: electron .)
 *
 * For development without compiling TypeScript, use ts-node or run the
 * pre-compiled JS from the legacy monolithic build in the root directory.
 */

'use strict';

const path = require('path');
const fs   = require('fs');

const COMPILED_MAIN = path.join(__dirname, 'apps', 'desktop', 'dist', 'main', 'index.js');

if (fs.existsSync(COMPILED_MAIN)) {
  // ── Production / post-build path ──────────────────────────────────────────
  require(COMPILED_MAIN);
} else {
  // ── Fallback: legacy monolithic main (pre-refactor) ───────────────────────
  // This allows the app to still open while the TypeScript build is being set up.
  const { app, BrowserWindow } = require('electron');

  console.warn(
    '[Nexus IDE] TypeScript build not found at:', COMPILED_MAIN,
    '\n[Nexus IDE] Run: npm run build --workspace=apps/desktop',
    '\n[Nexus IDE] Launching legacy fallback UI...'
  );

  function createFallbackWindow() {
    const win = new BrowserWindow({
      width:  1200,
      height: 780,
      minWidth: 800,
      minHeight: 600,
      title: 'Nexus IDE',
      backgroundColor: '#0d1117',
      show: false,
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
      },
    });

    // Load the legacy index.html if it still exists
    const legacyHtml = path.join(__dirname, 'index.html');
    if (fs.existsSync(legacyHtml)) {
      win.loadFile(legacyHtml);
    } else {
      win.loadURL('data:text/html,' + encodeURIComponent(`
        <!DOCTYPE html>
        <html lang="en">
        <head><meta charset="UTF-8"><title>Nexus IDE — Build Required</title>
        <style>
          body { margin:0; background:#0d1117; color:#e6edf3; font-family:system-ui,sans-serif;
                 display:flex; flex-direction:column; align-items:center; justify-content:center;
                 height:100vh; gap:16px; text-align:center; }
          h1  { font-size:28px; font-weight:700; color:#fff; }
          p   { color:#8b949e; font-size:14px; max-width:480px; line-height:1.6; }
          pre { background:#161b22; border:1px solid #30363d; border-radius:8px;
                padding:16px 24px; font-size:13px; color:#58a6ff; }
        </style></head>
        <body>
          <svg viewBox="0 0 64 64" width="72" height="72" fill="none">
            <rect width="64" height="64" rx="14" fill="#1d4ed8"/>
            <path d="M16 48L32 16L48 48" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M21 37H43" stroke="#93c5fd" stroke-width="3" stroke-linecap="round"/>
          </svg>
          <h1>Nexus IDE</h1>
          <p>The TypeScript monorepo build has not been compiled yet.<br/>
             Run the following commands to build and launch:</p>
          <pre>npm install\nnpm run build --workspace=apps/desktop\nnpm run electron</pre>
          <p style="font-size:12px;color:#484f58;">
            See <strong>README.md</strong> for the full setup guide.
          </p>
        </body></html>
      `));
    }

    win.once('ready-to-show', () => win.show());
  }

  app.whenReady().then(createFallbackWindow);
  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}
