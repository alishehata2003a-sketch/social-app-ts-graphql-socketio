import { Server, Socket } from "socket.io";
import chatService from "./service/chat.service";
import userRepository from "../user/repository/user.repository";
import { sendMessageDto, typingDto } from "./dto/chat.dto";
import { userRoom } from "../../lib/socket/emitter";

// userId -> the sockets that user has open right now
const online = new Map<string, Set<string>>();

export const isOnline = (userId: string) => online.has(userId);

const addSocket = (userId: string, socketId: string) => {
    const sockets = online.get(userId) ?? new Set<string>();
    sockets.add(socketId);
    online.set(userId, sockets);
    return sockets.size === 1;
};

const removeSocket = (userId: string, socketId: string) => {
    const sockets = online.get(userId);
    if (!sockets) return false;
    sockets.delete(socketId);
    if (sockets.size) return false;
    online.delete(userId);
    return true;
};

// presence only goes to the people who already follow this user or are followed by them
const broadcastPresence = async (io: Server, userId: string, event: "user_online" | "user_offline") => {
    const user = await userRepository.getOne({ _id: userId });
    if (!user) return;
    const contacts = [...user.followers, ...user.following].map((id) => id.toString());
    const rooms = [...new Set(contacts)].map(userRoom);
    if (rooms.length) io.to(rooms).emit(event, { userId, at: new Date().toISOString() });
};

export function registerChatHandlers(io: Server, socket: Socket) {
    const userId = socket.data.userId as string;
    // every user has a personal room, the only place private messages are sent
    socket.join(userRoom(userId));
    if (addSocket(userId, socket.id)) void broadcastPresence(io, userId, "user_online");

    socket.on("send_message", async (payload: unknown, ack?: (response: unknown) => void) => {
        try {
            const message = await chatService.sendFromSocket(userId, sendMessageDto.parse(payload));
            // the receiver gets new_message, the sender gets the saved message back through the ack
            ack?.({ ok: true, message });
        } catch (error) {
            ack?.({ ok: false, message: error instanceof Error ? error.message : "Message not sent" });
        }
    });

    socket.on("typing", (payload: unknown) => {
        try {
            const { receiverId, isTyping } = typingDto.parse(payload);
            io.to(userRoom(receiverId)).emit("user_typing", { from: userId, isTyping });
        } catch {
            // a malformed typing event is not worth closing the socket for
        }
    });

    socket.on("disconnect", () => {
        if (removeSocket(userId, socket.id)) void broadcastPresence(io, userId, "user_offline");
    });
}
