const path = require("node:path");
const { app, BrowserWindow } = require("electron");

function openGame() {
  const window = new BrowserWindow({
    width: 1280,
    height: 850,
    minWidth: 360,
    minHeight: 560,
    backgroundColor: "#21120d",
    icon: path.join(__dirname, "assets", "app-icon-512.png"),
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  window.loadFile(path.join(__dirname, "index.html"));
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
