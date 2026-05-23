const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("flyby", {
  isElectron: true,
  setAuthState: (authed) => ipcRenderer.send("flyby:auth-state", { authed }),
  openExternal: (url) => ipcRenderer.send("flyby:open-external", url),
});
