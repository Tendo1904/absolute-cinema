export {};

declare global {
  interface Window {
    electron: {
      listSources: () => Promise<any>;
      getSource: (id: number) => Promise<any>;
      clientConnect: () => void;
      clientDisconnect: () => void;
    };
  }
}