import { app, BrowserWindow} from "electron";
import { registerIpcHandlers } from "./ipcHandlers";
import * as path from "path";

function createWindow() {
    const win = new BrowserWindow({
        width: 1280,
        height: 720,
        webPreferences: {
            preload: path.join(__dirname, "../preload/index.js"),
        }
    });

    if (!app.isPackaged && process.env['ELECTRON_RENDERER_URL']) {
        win.loadURL(process.env['ELECTRON_RENDERER_URL'])
    } 
    else {
        win.loadFile(
            path.join(__dirname, "../renderer/index.html")
        );
    }
}

app.whenReady().then(() => {
    registerIpcHandlers();
    createWindow();
    console.log(app.isPackaged);
});