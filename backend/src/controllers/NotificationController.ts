import { Response, NextFunction } from 'express';
import { prisma } from '../config/db';
import { AppError } from '../middlewares/errorMiddleware';
import { AuthenticatedRequest } from '../types';

export class NotificationController {
  static async getAll(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        throw new AppError('Not authenticated', 401);
      }

      const notifications = await prisma.notification.findMany({
        where: { userId: req.user.id },
        orderBy: { createdAt: 'desc' }
      });

      return res.status(200).json({
        success: true,
        data: notifications
      });
    } catch (error) {
      return next(error);
    }
  }

  static async markAsRead(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        throw new AppError('Not authenticated', 401);
      }

      const { id } = req.params;
      const notification = await prisma.notification.findUnique({
        where: { id }
      });

      if (!notification) {
        throw new AppError('Notification not found', 404);
      }

      if (notification.userId !== req.user.id) {
        throw new AppError('Forbidden: Not authorized to modify this notification', 403);
      }

      const updated = await prisma.notification.update({
        where: { id },
        data: { isRead: true }
      });

      return res.status(200).json({
        success: true,
        message: 'Notification marked as read',
        data: updated
      });
    } catch (error) {
      return next(error);
    }
  }

  static async markAllAsRead(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        throw new AppError('Not authenticated', 401);
      }

      await prisma.notification.updateMany({
        where: { userId: req.user.id, isRead: false },
        data: { isRead: true }
      });

      return res.status(200).json({
        success: true,
        message: 'All notifications marked as read'
      });
    } catch (error) {
      return next(error);
    }
  }
}
