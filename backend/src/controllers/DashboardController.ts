import { Response, NextFunction } from 'express';
import { prisma } from '../config/db';
import { AppError } from '../middlewares/errorMiddleware';
import { AuthenticatedRequest } from '../types';

export class DashboardController {
  static async getStats(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        throw new AppError('Not authenticated', 401);
      }

      const now = new Date();

      if (req.user.role === 'ADMIN') {
        const [totalEmployees, totalTasks, completedTasks, pendingTasks, overdueTasks, recentTasks] = await Promise.all([
          prisma.employee.count(),
          prisma.task.count(),
          prisma.task.count({ where: { status: 'COMPLETED' } }),
          prisma.task.count({ where: { status: { in: ['PENDING', 'IN_PROGRESS'] } } }),
          prisma.task.count({
            where: {
              status: { not: 'COMPLETED' },
              dueDate: { lt: now }
            }
          }),
          prisma.task.findMany({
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
      } else {
        // EMPLOYEE role
        const employee = await prisma.employee.findUnique({
          where: { userId: req.user.id }
        });

        if (!employee) {
          throw new AppError('Employee record not found', 404);
        }

        const [totalTasks, completedTasks, pendingTasks, overdueTasks, recentTasks] = await Promise.all([
          prisma.task.count({ where: { assignedEmployeeId: employee.id } }),
          prisma.task.count({ where: { assignedEmployeeId: employee.id, status: 'COMPLETED' } }),
          prisma.task.count({ where: { assignedEmployeeId: employee.id, status: { in: ['PENDING', 'IN_PROGRESS'] } } }),
          prisma.task.count({
            where: {
              assignedEmployeeId: employee.id,
              status: { not: 'COMPLETED' },
              dueDate: { lt: now }
            }
          }),
          prisma.task.findMany({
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
    } catch (error) {
      return next(error);
    }
  }
}
