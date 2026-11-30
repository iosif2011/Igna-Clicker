const path = require("node:path");
const { app, BrowserWindow, shell } = require("electron");

function openGame() {
  const window = new BrowserWindow({
    width: 1280,
    height: 850,
    minWidth: 360,
    minHeight: 560,
    backgroundColor: "#21120d",
    icon: path.join(__dirname, "..", "html", "assets", "app-icon-512.png"),
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  window.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith("https://")) shell.openExternal(url);
    return { action: "deny" };
  });
  window.loadFile(path.join(__dirname, "..", "html", "index.html"));
}

app.whenReady().then(() => {
  app.setAppUserModelId("com.igna.tsourekiclicker");
  openGame();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) openGame();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
