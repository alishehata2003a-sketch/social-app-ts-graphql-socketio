import messageRepository from "../repository/message.repository";
import userRepository from "../../user/repository/user.repository";
import { getIO, userRoom } from "../../../lib/socket/emitter";
import { HistoryDto, SendMessageDto } from "../dto/chat.dto";
import { MessageDocument } from "../interface/message.interface";
import * as errors from "../errors";

class ChatService {
    private readonly messageRepository = messageRepository;
    private readonly userRepository = userRepository;

    // the shape that goes back over REST/GraphQL and over the socket
    private toPayload = (message: MessageDocument) => ({
        id: message.id,
        sender: message.sender.toString(),
        receiver: message.receiver.toString(),
        content: message.content,
        createdAt: message.createdAt?.toISOString() ?? new Date().toISOString(),
    });

    // used by the socket handler and by the GraphQL sendMessage mutation
    send = async (senderId: string, receiverId: string, content: string) => {
        if (senderId === receiverId) throw errors.cannotMessageYourself;
        const receiver = await this.userRepository.getOne({ _id: receiverId });
        if (!receiver || !receiver.isVerified) throw errors.receiverNotFound;
        const message = await this.messageRepository.create({ sender: senderId as any, receiver: receiverId as any, content });
        const payload = this.toPayload(message);
        // private messages go only to the receiver's own room, never to everyone
        getIO()?.to(userRoom(receiverId)).emit("new_message", payload);
        return payload;
    };

    sendFromSocket = async (senderId: string, sendMessageDto: SendMessageDto) => {
        return this.send(senderId, sendMessageDto.receiverId, sendMessageDto.content);
    };

    history = async (myId: string, historyDto: HistoryDto) => {
        const user = await this.userRepository.getOne({ _id: historyDto.userId });
        if (!user || !user.isVerified) throw errors.receiverNotFound;
        const messages = await this.messageRepository.findConversation(myId, historyDto.userId, historyDto.page);
        return messages.map(this.toPayload);
    };

    count = async (myId: string, userId: string) => {
        return this.messageRepository.countConversation(myId, userId);
    };
}

export default new ChatService();
