"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardController = void 0;
const db_1 = require("../config/db");
const errorMiddleware_1 = require("../middlewares/errorMiddleware");
class DashboardController {
    static async getStats(req, res, next) {
        try {
            if (!req.user) {
                throw new errorMiddleware_1.AppError('Not authenticated', 401);
            }
            const now = new Date();
            if (req.user.role === 'ADMIN') {
                const [totalEmployees, totalTasks, completedTasks, pendingTasks, overdueTasks, recentTasks] = await Promise.all([
                    db_1.prisma.employee.count(),
                    db_1.prisma.task.count(),
                    db_1.prisma.task.count({ where: { status: 'COMPLETED' } }),
                    db_1.prisma.task.count({ where: { status: { in: ['PENDING', 'IN_PROGRESS'] } } }),
                    db_1.prisma.task.count({
                        where: {
                            status: { not: 'COMPLETED' },
                            dueDate: { lt: now }
                        }
                    }),
                    db_1.prisma.task.findMany({
                        take: 5,
                        orderBy: { createdAt: 'desc' },
                        include: {
                            assignedEmployee: {
                                select: { name: true, email: true }
                            }
                        }
                    })
                ]);
                return res.status(200).json({
                    success: true,
                    data: {
                        role: 'ADMIN',
                        stats: {
                            totalEmployees,
                            totalTasks,
                            completedTasks,
                            pendingTasks,
                            overdueTasks
                        },
                        recentTasks
                    }
                });
            }
            else {
                // EMPLOYEE role
                const employee = await db_1.prisma.employee.findUnique({
                    where: { userId: req.user.id }
                });
                if (!employee) {
                    throw new errorMiddleware_1.AppError('Employee record not found', 404);
                }
                const [totalTasks, completedTasks, pendingTasks, overdueTasks, recentTasks] = await Promise.all([
                    db_1.prisma.task.count({ where: { assignedEmployeeId: employee.id } }),
                    db_1.prisma.task.count({ where: { assignedEmployeeId: employee.id, status: 'COMPLETED' } }),
                    db_1.prisma.task.count({ where: { assignedEmployeeId: employee.id, status: { in: ['PENDING', 'IN_PROGRESS'] } } }),
                    db_1.prisma.task.count({
                        where: {
                            assignedEmployeeId: employee.id,
                            status: { not: 'COMPLETED' },
                            dueDate: { lt: now }
                        }
                    }),
                    db_1.prisma.task.findMany({
                        where: { assignedEmployeeId: employee.id },
                        take: 5,
                        orderBy: { createdAt: 'desc' }
                    })
                ]);
                return res.status(200).json({
                    success: true,
                    data: {
                        role: 'EMPLOYEE',
                        stats: {
                            totalTasks,
                            completedTasks,
                            pendingTasks,
                            overdueTasks
                        },
                        recentTasks
                    }
                });
            }
        }
        catch (error) {
            return next(error);
        }
    }
}
exports.DashboardController = DashboardController;
