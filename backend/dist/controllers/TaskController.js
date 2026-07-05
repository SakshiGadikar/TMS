"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TaskController = void 0;
const db_1 = require("../config/db");
const errorMiddleware_1 = require("../middlewares/errorMiddleware");
const notificationService_1 = require("../services/notificationService");
const client_1 = require("@prisma/client");
const fs_1 = __importDefault(require("fs"));
class TaskController {
    static async getAll(req, res, next) {
        try {
            if (!req.user) {
                throw new errorMiddleware_1.AppError('Not authenticated', 401);
            }
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            const search = req.query.search || '';
            const status = req.query.status || '';
            const priority = req.query.priority || '';
            const sortBy = req.query.sortBy || 'createdAt';
            const sortOrder = req.query.sortOrder || 'desc';
            const skip = (page - 1) * limit;
            const where = {};
            // Role filter: employee can only see their own tasks
            if (req.user.role === 'EMPLOYEE') {
                const employee = await db_1.prisma.employee.findUnique({
                    where: { userId: req.user.id }
                });
                if (!employee) {
                    throw new errorMiddleware_1.AppError('Associated employee record not found', 404);
                }
                where.assignedEmployeeId = employee.id;
            }
            else if (req.query.assignedEmployeeId) {
                // Admin filtering by employee
                where.assignedEmployeeId = req.query.assignedEmployeeId;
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
                where.status = status;
            }
            if (priority) {
                where.priority = priority;
            }
            // Allowed sort fields
            const validSortFields = ['title', 'priority', 'status', 'startDate', 'dueDate', 'createdAt'];
            const actualSortBy = validSortFields.includes(sortBy) ? sortBy : 'createdAt';
            const actualSortOrder = sortOrder === 'asc' ? 'asc' : 'desc';
            const [tasks, total] = await Promise.all([
                db_1.prisma.task.findMany({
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
                db_1.prisma.task.count({ where })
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
        }
        catch (error) {
            return next(error);
        }
    }
    static async getById(req, res, next) {
        try {
            if (!req.user) {
                throw new errorMiddleware_1.AppError('Not authenticated', 401);
            }
            const { id } = req.params;
            const task = await db_1.prisma.task.findUnique({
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
                throw new errorMiddleware_1.AppError('Task not found', 404);
            }
            // Check access permission: Employee can only view their own tasks
            if (req.user.role === 'EMPLOYEE') {
                const employee = await db_1.prisma.employee.findUnique({
                    where: { userId: req.user.id }
                });
                if (!employee || task.assignedEmployeeId !== employee.id) {
                    throw new errorMiddleware_1.AppError('Forbidden: You do not have permission to view this task', 403);
                }
            }
            return res.status(200).json({
                success: true,
                data: task
            });
        }
        catch (error) {
            return next(error);
        }
    }
    static async create(req, res, next) {
        try {
            if (!req.user) {
                throw new errorMiddleware_1.AppError('Not authenticated', 401);
            }
            if (req.user.role !== 'ADMIN') {
                throw new errorMiddleware_1.AppError('Forbidden: Only admins can create tasks', 403);
            }
            const { title, description, priority, status, startDate, dueDate, assignedEmployeeId } = req.body;
            if (!title || !description || !startDate || !dueDate || !assignedEmployeeId) {
                // Cleanup uploaded file if request fails validation
                if (req.file) {
                    fs_1.default.unlinkSync(req.file.path);
                }
                throw new errorMiddleware_1.AppError('Missing required fields', 400);
            }
            const start = new Date(startDate);
            const due = new Date(dueDate);
            if (due < start) {
                if (req.file) {
                    fs_1.default.unlinkSync(req.file.path);
                }
                throw new errorMiddleware_1.AppError('Due date cannot be earlier than start date', 400);
            }
            // Verify employee exists
            const employee = await db_1.prisma.employee.findUnique({
                where: { id: assignedEmployeeId }
            });
            if (!employee) {
                if (req.file) {
                    fs_1.default.unlinkSync(req.file.path);
                }
                throw new errorMiddleware_1.AppError('Assigned employee does not exist', 404);
            }
            // Process file attachment
            let attachmentUrl = null;
            let attachmentOriginalName = null;
            let attachmentMimeType = null;
            if (req.file) {
                attachmentUrl = req.file.path.replace(/\\/g, '/'); // normalize separator
                attachmentOriginalName = req.file.originalname;
                attachmentMimeType = req.file.mimetype;
            }
            const task = await db_1.prisma.task.create({
                data: {
                    title,
                    description,
                    priority: priority || 'MEDIUM',
                    status: status || 'PENDING',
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
            await notificationService_1.NotificationService.createNotification(employee.userId, 'New Task Assigned', `You have been assigned a new task: "${title}". Due date is ${due.toLocaleDateString()}.`, 'TASK_ASSIGNED');
            return res.status(201).json({
                success: true,
                message: 'Task created and assigned successfully',
                data: task
            });
        }
        catch (error) {
            return next(error);
        }
    }
    static async update(req, res, next) {
        try {
            if (!req.user) {
                throw new errorMiddleware_1.AppError('Not authenticated', 401);
            }
            const { id } = req.params;
            const { title, description, priority, status, startDate, dueDate, assignedEmployeeId } = req.body;
            const existingTask = await db_1.prisma.task.findUnique({
                where: { id },
                include: {
                    assignedEmployee: true
                }
            });
            if (!existingTask) {
                if (req.file) {
                    fs_1.default.unlinkSync(req.file.path);
                }
                throw new errorMiddleware_1.AppError('Task not found', 404);
            }
            // RULE: Completed tasks cannot be edited
            if (existingTask.status === 'COMPLETED') {
                if (req.file) {
                    fs_1.default.unlinkSync(req.file.path);
                }
                throw new errorMiddleware_1.AppError('Cannot edit a task that has already been completed', 400);
            }
            let updatedTask;
            if (req.user.role === 'EMPLOYEE') {
                // Employees can only update task STATUS, nothing else!
                const employee = await db_1.prisma.employee.findUnique({
                    where: { userId: req.user.id }
                });
                if (!employee || existingTask.assignedEmployeeId !== employee.id) {
                    if (req.file) {
                        fs_1.default.unlinkSync(req.file.path);
                    }
                    throw new errorMiddleware_1.AppError('Forbidden: You can only update your own tasks', 403);
                }
                if (!status) {
                    throw new errorMiddleware_1.AppError('Employee can only update task status', 400);
                }
                const validStatuses = [client_1.TaskStatus.PENDING, client_1.TaskStatus.IN_PROGRESS, client_1.TaskStatus.COMPLETED];
                if (!validStatuses.includes(status)) {
                    throw new errorMiddleware_1.AppError('Invalid task status', 400);
                }
                updatedTask = await db_1.prisma.task.update({
                    where: { id },
                    data: { status: status }
                });
                // Trigger notifications if status changes to COMPLETED
                if (status === 'COMPLETED') {
                    // Notify creator
                    await notificationService_1.NotificationService.createNotification(existingTask.createdById, 'Task Completed', `Employee ${employee.name} has completed the task: "${existingTask.title}".`, 'TASK_COMPLETED');
                }
            }
            else {
                // Admin updates
                const start = startDate ? new Date(startDate) : existingTask.startDate;
                const due = dueDate ? new Date(dueDate) : existingTask.dueDate;
                if (due < start) {
                    if (req.file) {
                        fs_1.default.unlinkSync(req.file.path);
                    }
                    throw new errorMiddleware_1.AppError('Due date cannot be earlier than start date', 400);
                }
                // Process file attachment (delete old file if new one is uploaded)
                let attachmentUrl = existingTask.attachmentUrl;
                let attachmentOriginalName = existingTask.attachmentOriginalName;
                let attachmentMimeType = existingTask.attachmentMimeType;
                if (req.file) {
                    if (existingTask.attachmentUrl && fs_1.default.existsSync(existingTask.attachmentUrl)) {
                        try {
                            fs_1.default.unlinkSync(existingTask.attachmentUrl);
                        }
                        catch (e) {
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
                    const newEmployee = await db_1.prisma.employee.findUnique({
                        where: { id: assignedEmployeeId }
                    });
                    if (!newEmployee) {
                        if (req.file) {
                            fs_1.default.unlinkSync(req.file.path);
                        }
                        throw new errorMiddleware_1.AppError('New assigned employee does not exist', 404);
                    }
                    actualAssignedEmployeeId = assignedEmployeeId;
                    // Notify new employee
                    await notificationService_1.NotificationService.createNotification(newEmployee.userId, 'New Task Assigned', `You have been assigned a task: "${title || existingTask.title}". Due: ${due.toLocaleDateString()}.`, 'TASK_ASSIGNED');
                }
                updatedTask = await db_1.prisma.task.update({
                    where: { id },
                    data: {
                        title: title || existingTask.title,
                        description: description || existingTask.description,
                        priority: priority || existingTask.priority,
                        status: status || existingTask.status,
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
                    await notificationService_1.NotificationService.createNotification(existingTask.createdById, 'Task Completed', `Task "${existingTask.title}" has been marked completed by Admin.`, 'TASK_COMPLETED');
                    await notificationService_1.NotificationService.createNotification(existingTask.assignedEmployee.userId, 'Task Completed', `Your task: "${existingTask.title}" has been marked completed by Admin.`, 'TASK_COMPLETED');
                }
            }
            return res.status(200).json({
                success: true,
                message: 'Task updated successfully',
                data: updatedTask
            });
        }
        catch (error) {
            return next(error);
        }
    }
    static async delete(req, res, next) {
        try {
            if (!req.user) {
                throw new errorMiddleware_1.AppError('Not authenticated', 401);
            }
            if (req.user.role !== 'ADMIN') {
                throw new errorMiddleware_1.AppError('Forbidden: Only admins can delete tasks', 403);
            }
            const { id } = req.params;
            const task = await db_1.prisma.task.findUnique({
                where: { id }
            });
            if (!task) {
                throw new errorMiddleware_1.AppError('Task not found', 404);
            }
            // Delete attachment file from server if it exists
            if (task.attachmentUrl && fs_1.default.existsSync(task.attachmentUrl)) {
                try {
                    fs_1.default.unlinkSync(task.attachmentUrl);
                }
                catch (e) {
                    console.error('Failed to delete task file:', e);
                }
            }
            await db_1.prisma.task.delete({
                where: { id }
            });
            return res.status(200).json({
                success: true,
                message: 'Task deleted successfully'
            });
        }
        catch (error) {
            return next(error);
        }
    }
}
exports.TaskController = TaskController;
