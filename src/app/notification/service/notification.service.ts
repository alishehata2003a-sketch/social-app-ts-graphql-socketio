import notificationRepository from "../repository/notification.repository";
import { NotificationType } from "../enum";
import * as errors from "../errors";

class NotificationService {
    private readonly notificationRepository = notificationRepository;

    private find = async (myId: string, id: string) => {
        const notification = await this.notificationRepository.getOne({ _id: id, recipient: myId });
        if (!notification) throw errors.notificationNotFound;
        return notification;
    };

    // called by other services; never notify yourself
    notify = async (sender: string, recipient: string, type: NotificationType, target: string) => {
        if (sender === recipient) return;
        await this.notificationRepository.create({
            sender: sender as any, recipient: recipient as any, type, target: target as any,
        });
    };

    getAll = async (myId: string, page: number) => {
        return this.notificationRepository.findByRecipient(myId, page);
    };

    unseenCount = async (myId: string) => {
        return { count: await this.notificationRepository.countUnseen(myId) };
    };

    markSeen = async (myId: string, id: string) => {
        await this.find(myId, id);
        return this.notificationRepository.update({ _id: id }, { isSeen: true });
    };

    markAllSeen = async (myId: string) => {
        await this.notificationRepository.markAllSeen(myId);
    };

    delete = async (myId: string, id: string) => {
        await this.find(myId, id);
        await this.notificationRepository.delete(id);
    };
}

export default new NotificationService();
