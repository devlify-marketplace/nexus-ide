#!/bin/bash
ELECTRON_BIN="/home/sadeeeq/Desktop/nexus ide/node_modules/electron/dist/electron"
APP_DIR="/home/sadeeeq/Desktop/nexus ide/apps/desktop"

if [ -f "$ELECTRON_BIN" ]; then
    exec "$ELECTRON_BIN" "$APP_DIR" "$@"
else
    echo "Electron executable not found."
    exit 1
fi
