const { app, BrowserWindow, Tray, Menu, ipcMain, screen, shell, nativeImage } = require("electron");
const path = require("node:path");

const OVERLAY_URL = process.env.OVERLAY_URL || "http://localhost:3000/overlay";
const SIGNIN_URL = process.env.SIGNIN_URL || "http://localhost:3000/api/auth/signin/google?callbackUrl=/overlay";

let overlayWindow = null;
let tray = null;
let isClickThrough = true;

function createOverlay() {
  const display = screen.getPrimaryDisplay();
  const { width, height } = display.workAreaSize;

  overlayWindow = new BrowserWindow({
    x: 0,
    y: 0,
    width,
    height,
    frame: false,
    transparent: true,
    backgroundColor: "#00000000",
    hasShadow: false,
    resizable: false,
    movable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    focusable: false,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false,
    },
  });

  // Float over everything, including other apps' fullscreen windows
  overlayWindow.setAlwaysOnTop(true, "screen-saver");
  overlayWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });

  // Start click-through; toggled later when sign-in is needed
  setClickThrough(true);

  overlayWindow.loadURL(OVERLAY_URL);
  overlayWindow.once("ready-to-show", () => overlayWindow.showInactive());

  overlayWindow.webContents.on("did-fail-load", (_e, code, desc) => {
    console.error(`Overlay failed to load (${code}): ${desc}. Retrying in 1.5s…`);
    setTimeout(() => overlayWindow && overlayWindow.loadURL(OVERLAY_URL), 1500);
  });
}

function setClickThrough(enabled) {
  if (!overlayWindow) return;
  isClickThrough = enabled;
  // forward: true → cursor still hovers but events go to apps underneath
  overlayWindow.setIgnoreMouseEvents(enabled, { forward: true });
  overlayWindow.setFocusable(!enabled);
}

function createTray() {
  // Minimal 16x16 rocket glyph — drawn as a base64 PNG (white, template image).
  // macOS auto-inverts template images for light/dark menu bars.
  const img = nativeImage.createFromDataURL(
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAaUlEQVQ4y2NgGAWjYBSMglEwgAACDAAW2QABp1m+jwAAAABJRU5ErkJggg=="
  );
  img.setTemplateImage(true);
  tray = new Tray(img);
  tray.setToolTip("Starship Flyby");
  refreshTrayMenu({ authed: false });
}

function refreshTrayMenu(state) {
  const template = [
    {
      label: state.authed ? "Conectado a Google Calendar ✓" : "Sin conectar",
      enabled: false,
    },
    { type: "separator" },
    state.authed
      ? {
          label: "Cerrar sesión",
          click: () => {
            shell.openExternal("http://localhost:3000/api/auth/signout");
            setClickThrough(true);
          },
        }
      : {
          label: "Conectar Google Calendar…",
          click: () => {
            setClickThrough(false);
            if (overlayWindow) {
              overlayWindow.setFocusable(true);
              overlayWindow.focus();
              overlayWindow.loadURL(SIGNIN_URL);
            }
          },
        },
    {
      label: isClickThrough ? "Capturar clicks (debug)" : "Volver a click-through",
      click: () => setClickThrough(!isClickThrough),
    },
    { type: "separator" },
    {
      label: "Recargar overlay",
      click: () => overlayWindow && overlayWindow.loadURL(OVERLAY_URL),
    },
    { type: "separator" },
    {
      label: "Salir",
      click: () => app.quit(),
    },
  ];
  tray.setContextMenu(Menu.buildFromTemplate(template));
}

// IPC: renderer announces auth state — toggle click-through accordingly
ipcMain.on("flyby:auth-state", (_e, payload) => {
  const authed = Boolean(payload && payload.authed);
  setClickThrough(authed);
  refreshTrayMenu({ authed });
});

ipcMain.on("flyby:open-external", (_e, url) => {
  if (typeof url === "string" && /^https?:\/\//.test(url)) shell.openExternal(url);
});

app.whenReady().then(() => {
  // Hide from Dock on macOS — this is a menu-bar widget, not a window app
  if (process.platform === "darwin" && app.dock) app.dock.hide();
  createOverlay();
  createTray();
});

app.on("window-all-closed", (e) => {
  // Keep running in the menu bar even if the overlay is destroyed
  e.preventDefault();
});

app.on("activate", () => {
  if (!overlayWindow) createOverlay();
});
