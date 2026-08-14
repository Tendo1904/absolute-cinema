import { io, Socket } from "socket.io-client"

const socket: Socket = io("http://localhost:5000", 
    {autoConnect: false}
);

function callback(payload: any) {
    const status = payload.ok;
    const peers = payload.peers;
    const error = payload.error;

    if(error === undefined) {
        console.log(`Payload: ${status}, peers [${peers}]`)
        return
    }
    console.log(`Error ${error} occured!`)
}

export function clientConnect() {
    socket.removeAllListeners("connect");

    socket.on("connect", () => {
        console.log(`Connected to server with ID: ${socket.id}`);
        const roomId = "room228"
        const password = "password"
        socket.emit("CREATE_ROOM", {roomId, password}, callback);
    })

    if (!socket.connected)
        socket.connect();
}

export function clientDisconnect() {

    socket.on("disconnect", () => {
        console.log(`Disconnected from the server with ID: ${socket.io}`);
    })

    socket.disconnect();
}