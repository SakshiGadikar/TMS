"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationController = void 0;
const db_1 = require("../config/db");
const errorMiddleware_1 = require("../middlewares/errorMiddleware");
class NotificationController {
    static async getAll(req, res, next) {
        try {
            if (!req.user) {
                throw new errorMiddleware_1.AppError('Not authenticated', 401);
            }
            const notifications = await db_1.prisma.notification.findMany({
                where: { userId: req.user.id },
                orderBy: { createdAt: 'desc' }
            });
            return res.status(200).json({
                success: true,
                data: notifications
            });
        }
        catch (error) {
            return next(error);
        }
    }
    static async markAsRead(req, res, next) {
        try {
            if (!req.user) {
                throw new errorMiddleware_1.AppError('Not authenticated', 401);
            }
            const { id } = req.params;
            const notification = await db_1.prisma.notification.findUnique({
                where: { id }
            });
            if (!notification) {
                throw new errorMiddleware_1.AppError('Notification not found', 404);
            }
            if (notification.userId !== req.user.id) {
                throw new errorMiddleware_1.AppError('Forbidden: Not authorized to modify this notification', 403);
            }
            const updated = await db_1.prisma.notification.update({
                where: { id },
                data: { isRead: true }
            });
            return res.status(200).json({
                success: true,
                message: 'Notification marked as read',
                data: updated
            });
        }
        catch (error) {
            return next(error);
        }
    }
    static async markAllAsRead(req, res, next) {
        try {
            if (!req.user) {
                throw new errorMiddleware_1.AppError('Not authenticated', 401);
            }
            await db_1.prisma.notification.updateMany({
                where: { userId: req.user.id, isRead: false },
                data: { isRead: true }
            });
            return res.status(200).json({
                success: true,
                message: 'All notifications marked as read'
            });
        }
        catch (error) {
            return next(error);
        }
    }
}
exports.NotificationController = NotificationController;
