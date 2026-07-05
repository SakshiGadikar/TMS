import { prisma } from '../config/db';

export class NotificationService {
  static async createNotification(userId: string, title: string, message: string, type: string) {
    try {
      return await prisma.notification.create({
        data: {
          userId,
          title,
          message,
          type,
          isRead: false
        }
      });
    } catch (error) {
      console.error('Error creating notification:', error);
    }
  }
}
