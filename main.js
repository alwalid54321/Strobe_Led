const { app, BrowserWindow, globalShortcut, ipcMain, Tray, Menu, nativeImage } = require('electron');
const path = require('path');

let mainWindow;
let tray;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1400,
        height: 900,
        minWidth: 800,
        minHeight: 500,
        frame: false,
        transparent: false,
        backgroundColor: '#06060a',
        icon: path.join(__dirname, 'icon.png'),
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
            backgroundThrottling: false  // Keep rendering even when unfocused
        }
    });

    mainWindow.loadFile('index.html');

    // Allow audio capture permission automatically
    mainWindow.webContents.session.setPermissionRequestHandler((webContents, permission, callback) => {
        if (permission === 'media') {
            callback(true);
        } else {
            callback(false);
        }
    });

    mainWindow.on('closed', () => { mainWindow = null; });
}

// ─── System Tray ───
function createTray() {
    // Create a simple 16x16 tray icon programmatically
    const icon = nativeImage.createFromDataURL(
        'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAKklEQVQ4T2P8z8DwHwMNACMDFQBD' +
        'kwEMDAyMo4EYDSED/v8fDcRoCSYAHkUJEeVJl7MAAAAASUVORK5CYII='
    );
    tray = new Tray(icon);
    const contextMenu = Menu.buildFromTemplate([
        { label: 'Show/Hide', click: () => mainWindow.isVisible() ? mainWindow.hide() : mainWindow.show() },
        { label: 'Always on Top', type: 'checkbox', checked: false, click: (item) => { mainWindow.setAlwaysOnTop(item.checked); } },
        { type: 'separator' },
        { label: 'Quit', click: () => app.quit() }
    ]);
    tray.setToolTip('Strobe LED Wall');
    tray.setContextMenu(contextMenu);
    tray.on('click', () => mainWindow.isVisible() ? mainWindow.hide() : mainWindow.show());
}

// ─── App Lifecycle ───
app.whenReady().then(() => {
    createWindow();
    createTray();

    // Global hotkeys (work even when app is not focused)
    globalShortcut.register('CommandOrControl+Shift+V', () => {
        if (mainWindow.isVisible()) { mainWindow.hide(); } else { mainWindow.show(); mainWindow.focus(); }
    });
    globalShortcut.register('CommandOrControl+Shift+T', () => {
        const isOnTop = mainWindow.isAlwaysOnTop();
        mainWindow.setAlwaysOnTop(!isOnTop);
        mainWindow.webContents.send('always-on-top-changed', !isOnTop);
    });
});

app.on('window-all-closed', () => { app.quit(); });
app.on('will-quit', () => { globalShortcut.unregisterAll(); });

// ─── IPC Handlers ───
ipcMain.handle('toggle-always-on-top', () => {
    const isOnTop = mainWindow.isAlwaysOnTop();
    mainWindow.setAlwaysOnTop(!isOnTop);
    return !isOnTop;
});

ipcMain.handle('minimize-window', () => { mainWindow.minimize(); });
ipcMain.handle('maximize-window', () => {
    if (mainWindow.isMaximized()) mainWindow.unmaximize();
    else mainWindow.maximize();
    return mainWindow.isMaximized();
});
ipcMain.handle('close-window', () => { mainWindow.close(); });

ipcMain.handle('get-system-audio-source', async () => {
    const { desktopCapturer } = require('electron');
    const sources = await desktopCapturer.getSources({ types: ['screen'], thumbnailSize: { width: 0, height: 0 } });
    return sources[0]?.id || null;
});
