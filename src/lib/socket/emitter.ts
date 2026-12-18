import { Server } from "socket.io";

// the io instance lives here so services can push events without importing the socket setup
let io: Server | undefined;

export const setIO = (server: Server) => { io = server; };

export const getIO = () => io;

export const userRoom = (userId: string) => `user:${userId}`;
