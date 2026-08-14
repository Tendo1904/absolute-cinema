import { ipcMain } from "electron";
import { listSources } from "./services/listScreen";
import { getSource } from "./services/getScreen";
import { clientConnect, clientDisconnect } from "../../signaling/client";

export function registerIpcHandlers() {
    ipcMain.handle("list-sources", listSources);
    ipcMain.handle("get-source", getSource);
    ipcMain.handle("connect", clientConnect);
    ipcMain.handle("disconnect", clientDisconnect);
}