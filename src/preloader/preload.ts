import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld(
    'electron',
    {
        listSources: () => ipcRenderer.invoke("list-sources"),
        getSource: (id: number) => ipcRenderer.invoke("get-source", id),
    }
)