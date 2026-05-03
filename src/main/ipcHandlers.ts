import { ipcMain } from "electron";
import { listSources } from "./services/listScreen";
import { getSource } from "./services/getScreen";

export function registerIpcHandlers() {
    ipcMain.handle("list-sources", listSources);
    ipcMain.handle("get-source", getSource);
}