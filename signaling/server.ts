import { ok } from "assert";
import { error } from "console";
import express, { Request, Response } from "express"
import http from "http"
import { Server } from "socket.io"

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "*",
    },
});

interface Room {
    id: string,
    password: string,
    clients: Set<string>,
}

const rooms = new Map<string, Room>();

app.get('/', (req: Request, res: Response) => {
    res.send("Server is on");
});

const port = process.env.port || 5000;

io.on("connection", (socket) => {
    console.log("connected", socket.id);

    socket.on("CREATE_ROOM", ({ roomId, password }, cb) => {
        if (rooms.has(roomId)) {
            return cb({ ok: false, error: "Room exists" });
        }

        rooms.set(roomId, {
            id: roomId,
            password,
            clients: new Set([socket.id]),
        });

        console.log(`Room with ${roomId} id and ${password} password is on`);
        socket.join(roomId);
        
        cb({
            ok: true,
            peers: []
        });
    })
})

server.listen(port, () => {
    console.log(`Server is on http://localhost:${port} port`)
})