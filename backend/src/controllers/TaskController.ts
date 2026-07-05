import { Response, NextFunction } from 'express';
import { prisma } from '../config/db';
import { AppError } from '../middlewares/errorMiddleware';
import { AuthenticatedRequest } from '../types';
import { NotificationService } from '../services/notificationService';
import { TaskStatus, TaskPriority } from '@prisma/client';
import fs from 'fs';

export class TaskController {
  static async getAll(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        throw new AppError('Not authenticated', 401);
      }

      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const search = (req.query.search as string) || '';
      const status = (req.query.status as string) || '';
      const priority = (req.query.priority as string) || '';
      const sortBy = (req.query.sortBy as string) || 'createdAt';
      const sortOrder = (req.query.sortOrder as string) || 'desc';

      const skip = (page - 1) * limit;
      const where: any = {};

      // Role filter: employee can only see their own tasks
      if (req.user.role === 'EMPLOYEE') {
        const employee = await prisma.employee.findUnique({
          where: { userId: req.user.id }
        });
        if (!employee) {
          throw new AppError('Associated employee record not found', 404);
        }
        where.assignedEmployeeId = employee.id;
      } else if (req.query.assignedEmployeeId) {
        // Admin filtering by employee
        where.assignedEmployeeId = req.query.assignedEmployeeId as string;
      }

      // Search filter (title or description)
      if (search) {
        where.OR = [
          { title: { contains: search } },
          { description: { contains: search } }
        ];
      }

      // Dropdown filters
      if (status) {
        where.status = status as TaskStatus;
      }
      if (priority) {
        where.priority = priority as TaskPriority;
      }

      // Allowed sort fields
      const validSortFields = ['title', 'priority', 'status', 'startDate', 'dueDate', 'createdAt'];
      const actualSortBy = validSortFields.includes(sortBy) ? sortBy : 'createdAt';
      const actualSortOrder = sortOrder === 'asc' ? 'asc' : 'desc';

      const [tasks, total] = await Promise.all([
        prisma.task.findMany({
          where,
          orderBy: {
            [actualSortBy]: actualSortOrder
          },
          skip,
          take: limit,
          include: {
            assignedEmployee: {
              select: {
                id: true,
                name: true,
                email: true,
                department: true,
                designation: true
              }
            },
            createdBy: {
              select: {
                id: true,
                fullName: true,
                email: true
              }
            }
          }
        }),
        prisma.task.count({ where })
      ]);

      return res.status(200).json({
        success: true,
        data: tasks,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit)
        }
      });
    } catch (error) {
      return next(error);
    }
  }

  static async getById(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        throw new AppError('Not authenticated', 401);
      }

      const { id } = req.params;
      const task = await prisma.task.findUnique({
        where: { id },
        include: {
          assignedEmployee: true,
          createdBy: {
            select: {
              id: true,
              fullName: true,
              email: true
            }
          }
        }
      });

      if (!task) {
        throw new AppError('Task not found', 404);
      }

      // Check access permission: Employee can only view their own tasks
      if (req.user.role === 'EMPLOYEE') {
        const employee = await prisma.employee.findUnique({
          where: { userId: req.user.id }
        });
        if (!employee || task.assignedEmployeeId !== employee.id) {
          throw new AppError('Forbidden: You do not have permission to view this task', 403);
        }
      }

      return res.status(200).json({
        success: true,
        data: task
      });
    } catch (error) {
      return next(error);
    }
  }

  static async create(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        throw new AppError('Not authenticated', 401);
      }
      if (req.user.role !== 'ADMIN') {
        throw new AppError('Forbidden: Only admins can create tasks', 403);
      }

      const { title, description, priority, status, startDate, dueDate, assignedEmployeeId } = req.body;

      if (!title || !description || !startDate || !dueDate || !assignedEmployeeId) {
        // Cleanup uploaded file if request fails validation
        if (req.file) {
          fs.unlinkSync(req.file.path);
        }
        throw new AppError('Missing required fields', 400);
      }

      const start = new Date(startDate);
      const due = new Date(dueDate);

      if (due < start) {
        if (req.file) {
          fs.unlinkSync(req.file.path);
        }
        throw new AppError('Due date cannot be earlier than start date', 400);
      }

      // Verify employee exists
      const employee = await prisma.employee.findUnique({
        where: { id: assignedEmployeeId }
      });
      if (!employee) {
        if (req.file) {
          fs.unlinkSync(req.file.path);
        }
        throw new AppError('Assigned employee does not exist', 404);
      }

      // Process file attachment
      let attachmentUrl: string | null = null;
      let attachmentOriginalName: string | null = null;
      let attachmentMimeType: string | null = null;

      if (req.file) {
        attachmentUrl = req.file.path.replace(/\\/g, '/'); // normalize separator
        attachmentOriginalName = req.file.originalname;
        attachmentMimeType = req.file.mimetype;
      }

      const task = await prisma.task.create({
        data: {
          title,
          description,
          priority: (priority as TaskPriority) || 'MEDIUM',
          status: (status as TaskStatus) || 'PENDING',
          startDate: start,
          dueDate: due,
          assignedEmployeeId,
          attachmentUrl,
          attachmentOriginalName,
          attachmentMimeType,
          createdById: req.user.id
        }
      });

      // Notify the assigned employee (find their User ID)
      await NotificationService.createNotification(
        employee.userId,
        'New Task Assigned',
        `You have been assigned a new task: "${title}". Due date is ${due.toLocaleDateString()}.`,
        'TASK_ASSIGNED'
      );

      return res.status(201).json({
        success: true,
        message: 'Task created and assigned successfully',
        data: task
      });
    } catch (error) {
      return next(error);
    }
  }

  static async update(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        throw new AppError('Not authenticated', 401);
      }

      const { id } = req.params;
      const { title, description, priority, status, startDate, dueDate, assignedEmployeeId } = req.body;

      const existingTask = await prisma.task.findUnique({
        where: { id },
        include: {
          assignedEmployee: true
        }
      });

      if (!existingTask) {
        if (req.file) {
          fs.unlinkSync(req.file.path);
        }
        throw new AppError('Task not found', 404);
      }

      // RULE: Completed tasks cannot be edited
      if (existingTask.status === 'COMPLETED') {
        if (req.file) {
          fs.unlinkSync(req.file.path);
        }
        throw new AppError('Cannot edit a task that has already been completed', 400);
      }

      let updatedTask;

      if (req.user.role === 'EMPLOYEE') {
        // Employees can only update task STATUS, nothing else!
        const employee = await prisma.employee.findUnique({
          where: { userId: req.user.id }
        });
        if (!employee || existingTask.assignedEmployeeId !== employee.id) {
          if (req.file) {
            fs.unlinkSync(req.file.path);
          }
          throw new AppError('Forbidden: You can only update your own tasks', 403);
        }

        if (!status) {
          throw new AppError('Employee can only update task status', 400);
        }

        const validStatuses = [TaskStatus.PENDING, TaskStatus.IN_PROGRESS, TaskStatus.COMPLETED];
        if (!validStatuses.includes(status as TaskStatus)) {
          throw new AppError('Invalid task status', 400);
        }

        updatedTask = await prisma.task.update({
          where: { id },
          data: { status: status as TaskStatus }
        });

        // Trigger notifications if status changes to COMPLETED
        if (status === 'COMPLETED') {
          // Notify creator
          await NotificationService.createNotification(
            existingTask.createdById,
            'Task Completed',
            `Employee ${employee.name} has completed the task: "${existingTask.title}".`,
            'TASK_COMPLETED'
          );
        }
      } else {
        // Admin updates
        const start = startDate ? new Date(startDate) : existingTask.startDate;
        const due = dueDate ? new Date(dueDate) : existingTask.dueDate;

        if (due < start) {
          if (req.file) {
            fs.unlinkSync(req.file.path);
          }
          throw new AppError('Due date cannot be earlier than start date', 400);
        }

        // Process file attachment (delete old file if new one is uploaded)
        let attachmentUrl = existingTask.attachmentUrl;
        let attachmentOriginalName = existingTask.attachmentOriginalName;
        let attachmentMimeType = existingTask.attachmentMimeType;

        if (req.file) {
          if (existingTask.attachmentUrl && fs.existsSync(existingTask.attachmentUrl)) {
            try {
              fs.unlinkSync(existingTask.attachmentUrl);
            } catch (e) {
              console.error('Failed to delete old file:', e);
            }
          }
          attachmentUrl = req.file.path.replace(/\\/g, '/');
          attachmentOriginalName = req.file.originalname;
          attachmentMimeType = req.file.mimetype;
        }

        let actualAssignedEmployeeId = existingTask.assignedEmployeeId;
        if (assignedEmployeeId && assignedEmployeeId !== existingTask.assignedEmployeeId) {
          // Verify new employee exists
          const newEmployee = await prisma.employee.findUnique({
            where: { id: assignedEmployeeId }
          });
          if (!newEmployee) {
            if (req.file) {
              fs.unlinkSync(req.file.path);
            }
            throw new AppError('New assigned employee does not exist', 404);
          }
          actualAssignedEmployeeId = assignedEmployeeId;

          // Notify new employee
          await NotificationService.createNotification(
            newEmployee.userId,
            'New Task Assigned',
            `You have been assigned a task: "${title || existingTask.title}". Due: ${due.toLocaleDateString()}.`,
            'TASK_ASSIGNED'
          );
        }

        updatedTask = await prisma.task.update({
          where: { id },
          data: {
            title: title || existingTask.title,
            description: description || existingTask.description,
            priority: (priority as TaskPriority) || existingTask.priority,
            status: (status as TaskStatus) || existingTask.status,
            startDate: start,
            dueDate: due,
            assignedEmployeeId: actualAssignedEmployeeId,
            attachmentUrl,
            attachmentOriginalName,
            attachmentMimeType
          }
        });

        // Trigger notifications if status changes to COMPLETED
        if (status === 'COMPLETED') {
          // Notify creator and employee
          await NotificationService.createNotification(
            existingTask.createdById,
            'Task Completed',
            `Task "${existingTask.title}" has been marked completed by Admin.`,
            'TASK_COMPLETED'
          );
          await NotificationService.createNotification(
            existingTask.assignedEmployee.userId,
            'Task Completed',
            `Your task: "${existingTask.title}" has been marked completed by Admin.`,
            'TASK_COMPLETED'
          );
        }
      }

      return res.status(200).json({
        success: true,
        message: 'Task updated successfully',
        data: updatedTask
      });
    } catch (error) {
      return next(error);
    }
  }

  static async delete(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        throw new AppError('Not authenticated', 401);
      }
      if (req.user.role !== 'ADMIN') {
        throw new AppError('Forbidden: Only admins can delete tasks', 403);
      }

      const { id } = req.params;
      const task = await prisma.task.findUnique({
        where: { id }
      });

      if (!task) {
        throw new AppError('Task not found', 404);
      }

      // Delete attachment file from server if it exists
      if (task.attachmentUrl && fs.existsSync(task.attachmentUrl)) {
        try {
          fs.unlinkSync(task.attachmentUrl);
        } catch (e) {
          console.error('Failed to delete task file:', e);
        }
      }

      await prisma.task.delete({
        where: { id }
      });

      return res.status(200).json({
        success: true,
        message: 'Task deleted successfully'
      });
    } catch (error) {
      return next(error);
    }
  }
}
