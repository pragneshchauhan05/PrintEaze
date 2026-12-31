const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('printEaseAgent', {
  listPrinters: () => ipcRenderer.invoke('printers:list'),
  startAgent: (config) => ipcRenderer.invoke('agent:start', config),
  stopAgent: () => ipcRenderer.invoke('agent:stop'),
  onLog: (cb) => ipcRenderer.on('agent:log', (_e, msg) => cb(msg)),
  onStatus: (cb) => ipcRenderer.on('agent:status', (_e, status) => cb(status)),
});
