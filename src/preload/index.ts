import { contextBridge, ipcRenderer } from "electron";
import { clientConnect, clientDisconnect } from "../../signaling/client";

contextBridge.exposeInMainWorld(
    'electron',
    {
        listSources: () => ipcRenderer.invoke("list-sources"),
        getSource: (id: number) => ipcRenderer.invoke("get-source", id),
        clientConnect: () => ipcRenderer.invoke("connect"),
        clientDisconnect: () => ipcRenderer.invoke("disconnect")
    }
)