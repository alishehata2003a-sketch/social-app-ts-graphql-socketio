import { AbstractRepository } from "../../../lib/db/abstract.repository";
import { Message } from "../model/message.model";
import { IMessage } from "../interface/message.interface";

export class MessageRepository extends AbstractRepository<IMessage> {
    constructor() {
        super(Message);
    }

    // the two sides of one conversation, newest page first, then flipped so the page reads old -> new
    async findConversation(first: string, second: string, page: number) {
        const messages = await Message.find({
            $or: [{ sender: first, receiver: second }, { sender: second, receiver: first }],
        }).sort({ createdAt: -1 }).skip((page - 1) * 20).limit(20);
        return messages.reverse();
    }

    countConversation(first: string, second: string) {
        return Message.countDocuments({
            $or: [{ sender: first, receiver: second }, { sender: second, receiver: first }],
        });
    }
}

export default new MessageRepository();
