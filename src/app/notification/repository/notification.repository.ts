import { AbstractRepository } from "../../../lib/db/abstract.repository";
import { Notification } from "../model/notification.model";
import { INotification } from "../interface/notification.interface";

export class NotificationRepository extends AbstractRepository<INotification> {
    constructor() {
        super(Notification);
    }

    findByRecipient(recipient: string, page: number) {
        return Notification.find({ recipient }).sort({ createdAt: -1 })
            .skip((page - 1) * 20).limit(20).populate("sender", "userName profilePicturePath");
    }

    countUnseen(recipient: string) {
        return Notification.countDocuments({ recipient, isSeen: false });
    }

    markAllSeen(recipient: string) {
        return Notification.updateMany({ recipient, isSeen: false }, { isSeen: true });
    }

    delete(id: string) {
        return Notification.deleteOne({ _id: id });
    }

    deleteByTarget(target: string) {
        return Notification.deleteMany({ target });
    }

    deleteByTargets(targets: string[]) {
        return Notification.deleteMany({ target: { $in: targets } });
    }
}

export default new NotificationRepository();
