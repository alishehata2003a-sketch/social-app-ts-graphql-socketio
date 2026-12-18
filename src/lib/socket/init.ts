import { Server as HttpServer } from "node:http";
import { Server } from "socket.io";
import { AppError } from "../error";
import { verifySession } from "../auth/session";
import { registerChatHandlers } from "../../app/chat/socket";
import { setIO } from "./emitter";

export function initSocket(server: HttpServer) {
    const io = new Server(server, { cors: { origin: "*" } });

    // 1. authenticate the handshake with the same access token the REST API uses
    io.use(async (socket, next) => {
        try {
            const token = socket.handshake.auth?.token;
            if (!token) throw new AppError("Unauthorized", 401);
            const payload = await verifySession(token);
            // 2. keep the user on the socket so every handler and room can use it
            socket.data.userId = payload.id;
            next();
        } catch (error) {
            next(new Error(error instanceof Error ? error.message : "Unauthorized"));
        }
    });

    io.on("connection", (socket) => registerChatHandlers(io, socket));
    setIO(io);
    return io;
}
