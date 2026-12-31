/** Main window: frameless, preload-bound renderer with system tray support. */
const { BrowserWindow, Tray, Menu, nativeImage } = require('electron');
const path = require('path');
const fs = require('fs-extra');
const bridge = require('./bridge');

let tray = null;

function createTray(mainWindow) {
  const iconPath = path.join(__dirname, '..', 'src', 'assets', 'zenon-logo.png');
  let icon = null;
  if (fs.existsSync(iconPath)) {
    icon = nativeImage.createFromPath(iconPath).resize({ width: 16, height: 16 });
  } else {
    // Fallback: create a simple colored square
    icon = nativeImage.createEmpty();
  }

  tray = new Tray(icon);
  tray.setToolTip('Zenon Client');

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Show Launcher',
      click: () => {
        if (mainWindow) {
          if (mainWindow.isMinimized()) mainWindow.restore();
          mainWindow.show();
          mainWindow.focus();
        }
      }
    },
    {
      label: 'Quit Zenon',
      click: () => {
        mainWindow.destroy(); // This will trigger app.quit via main.js
      }
    }
  ]);

  tray.setContextMenu(contextMenu);

  // Double-click tray icon to show/hide
  tray.on('double-click', () => {
    if (mainWindow) {
      if (mainWindow.isVisible()) {
        mainWindow.hide();
      } else {
        if (mainWindow.isMinimized()) mainWindow.restore();
        mainWindow.show();
        mainWindow.focus();
      }
    }
  });

  return tray;
}

function createWindow() {
  const iconPath = path.join(__dirname, '..', 'src', 'assets', 'zenon-logo.png');
  const opts = {
    width: 1280,
    height: 800,
    minWidth: 960,
    minHeight: 600,
    frame: false,
    transparent: false,
    backgroundColor: '#000000',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, '..', 'preload.js')
    },
    // Don't show immediately - we'll show after tray is ready
    show: false
  };
  if (fs.existsSync(iconPath)) opts.icon = iconPath;

  const mainWindow = new BrowserWindow(opts);
  bridge.setWindow(mainWindow);

  mainWindow.loadFile(path.join(__dirname, '..', 'src', 'index.html'));
  mainWindow.once('ready-to-show', () => {
    try {
      mainWindow.show();
      mainWindow.focus();
    } catch (e) {}
  });

  // Create tray when window is ready
  mainWindow.once('ready-to-show', () => {
    createTray(mainWindow);
  });

  // Handle minimize to tray instead of closing
  mainWindow.on('minimize', (e) => {
    // Check if we should minimize to tray instead of taskbar
    // This will be controlled by the renderer via IPC
  });

  let forceQuit = false;
  mainWindow.on('close', (e) => {
    // If we have a tray and not forcing quit, minimize to tray instead of closing
    if (tray && !forceQuit) {
      e.preventDefault();
      mainWindow.hide();
    }
  });

  // IPC to force quit (bypass tray minimize)
  const { ipcMain } = require('electron');
  ipcMain.on('window-force-quit', () => {
    forceQuit = true;
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.close();
    }
  });

  // IPC to minimize to tray explicitly
  ipcMain.on('window-minimize-to-tray', () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.hide();
    }
  });

  mainWindow.on('closed', () => {
    bridge.setWindow(null);
    if (tray) {
      tray.destroy();
      tray = null;
    }
  });
}

/** Show the window (restore from tray/minimized) */
function showWindow() {
  const mainWindow = bridge.getWindow();
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.show();
    mainWindow.focus();
  }
}

/** Hide the window to tray */
function hideWindow() {
  const mainWindow = bridge.getWindow();
  if (mainWindow) {
    mainWindow.hide();
  }
}

module.exports = { createWindow, showWindow, hideWindow };
