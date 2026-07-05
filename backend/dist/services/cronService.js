"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CronService = void 0;
const node_cron_1 = __importDefault(require("node-cron"));
const db_1 = require("../config/db");
const notificationService_1 = require("./notificationService");
class CronService {
    static init() {
        const isEnabled = process.env.CRON_ENABLED === 'true';
        if (!isEnabled) {
            console.log('[Cron Service] Disabled via environment config');
            return;
        }
        console.log('[Cron Service] Initializing task due reminders schedule...');
        // Runs every hour
        node_cron_1.default.schedule('0 * * * *', async () => {
            await CronService.checkDueReminders();
        });
        // Run once immediately on startup
        setTimeout(() => {
            CronService.checkDueReminders();
        }, 5000); // 5s delay to let server start up and migrations complete
    }
    static async checkDueReminders() {
        try {
            console.log('[Cron Service] Checking for tasks due within 24 hours...');
            const now = new Date();
            const oneDayFromNow = new Date();
            oneDayFromNow.setDate(now.getDate() + 1);
            const tasks = await db_1.prisma.task.findMany({
                where: {
                    status: { not: 'COMPLETED' },
                    dueDate: {
                        gte: now,
                        lte: oneDayFromNow
                    }
                },
                include: {
                    assignedEmployee: true
                }
            });
            console.log(`[Cron Service] Found ${tasks.length} tasks due within 24 hours.`);
            for (const task of tasks) {
                const title = 'Task Due Reminder';
                const message = `Reminder: Your assigned task "${task.title}" is due on ${task.dueDate.toLocaleDateString()} at ${task.dueDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}. Please update its progress.`;
                // Prevent duplicate spam within 12 hours
                const existingNotification = await db_1.prisma.notification.findFirst({
                    where: {
                        userId: task.assignedEmployee.userId,
                        title,
                        message: { contains: task.title },
                        createdAt: {
                            gte: new Date(now.getTime() - 12 * 60 * 60 * 1000)
                        }
                    }
                });
                if (!existingNotification) {
                    await notificationService_1.NotificationService.createNotification(task.assignedEmployee.userId, title, message, 'TASK_DUE_REMINDER');
                    console.log(`[Cron Service] Dispatched reminder for task "${task.title}" to employee "${task.assignedEmployee.name}"`);
                }
            }
        }
        catch (error) {
            console.error('[Cron Service] Error running checkDueReminders:', error);
        }
    }
}
exports.CronService = CronService;
