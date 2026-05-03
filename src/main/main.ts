import { app, BrowserWindow} from "electron";
import { registerIpcHandlers } from "./ipcHandlers";
import * as path from "path";

function createWindow() {
    const win = new BrowserWindow({
        width: 1280,
        height: 720,
        webPreferences: {
            preload: path.join(__dirname, "../preloader/preload.js"),
        }
    });

    win.loadFile(
        path.join(__dirname, "../renderer/index.html")
    );
}

app.whenReady().then(() => {
    registerIpcHandlers();
    createWindow();
});