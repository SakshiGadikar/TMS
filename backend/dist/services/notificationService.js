"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationService = void 0;
const db_1 = require("../config/db");
class NotificationService {
    static async createNotification(userId, title, message, type) {
        try {
            return await db_1.prisma.notification.create({
                data: {
                    userId,
                    title,
                    message,
                    type,
                    isRead: false
                }
            });
        }
        catch (error) {
            console.error('Error creating notification:', error);
        }
    }
}
exports.NotificationService = NotificationService;
