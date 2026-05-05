const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    // Window controls
    minimizeWindow: () => ipcRenderer.invoke('minimize-window'),
    maximizeWindow: () => ipcRenderer.invoke('maximize-window'),
    closeWindow: () => ipcRenderer.invoke('close-window'),
    toggleAlwaysOnTop: () => ipcRenderer.invoke('toggle-always-on-top'),

    // System audio — gets the desktop capturer source ID (no dialog needed)
    getSystemAudioSource: () => ipcRenderer.invoke('get-system-audio-source'),

    // Listen for always-on-top changes from global hotkey
    onAlwaysOnTopChanged: (callback) => ipcRenderer.on('always-on-top-changed', (_, value) => callback(value))
});
