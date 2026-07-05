"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EmployeeController = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const db_1 = require("../config/db");
const errorMiddleware_1 = require("../middlewares/errorMiddleware");
class EmployeeController {
    static async getAll(req, res, next) {
        try {
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            const search = req.query.search || '';
            const sortBy = req.query.sortBy || 'createdAt';
            const sortOrder = req.query.sortOrder || 'desc';
            const skip = (page - 1) * limit;
            const where = {};
            if (search) {
                where.OR = [
                    { name: { contains: search } },
                    { email: { contains: search } },
                    { department: { contains: search } },
                    { designation: { contains: search } }
                ];
            }
            // Allowed sort fields
            const validSortFields = ['name', 'email', 'department', 'designation', 'createdAt'];
            const actualSortBy = validSortFields.includes(sortBy) ? sortBy : 'createdAt';
            const actualSortOrder = sortOrder === 'asc' ? 'asc' : 'desc';
            const [employees, total] = await Promise.all([
                db_1.prisma.employee.findMany({
                    where,
                    orderBy: {
                        [actualSortBy]: actualSortOrder
                    },
                    skip,
                    take: limit,
                    include: {
                        user: {
                            select: {
                                id: true,
                                role: true,
                                createdAt: true
                            }
                        }
                    }
                }),
                db_1.prisma.employee.count({ where })
            ]);
            return res.status(200).json({
                success: true,
                data: employees,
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
            const { id } = req.params;
            const employee = await db_1.prisma.employee.findUnique({
                where: { id },
                include: {
                    user: {
                        select: {
                            id: true,
                            role: true
                        }
                    }
                }
            });
            if (!employee) {
                throw new errorMiddleware_1.AppError('Employee not found', 404);
            }
            return res.status(200).json({
                success: true,
                data: employee
            });
        }
        catch (error) {
            return next(error);
        }
    }
    static async create(req, res, next) {
        try {
            const { name, email, department, designation, password } = req.body;
            if (!name || !email || !department || !designation) {
                throw new errorMiddleware_1.AppError('Name, email, department, and designation are required', 400);
            }
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                throw new errorMiddleware_1.AppError('Invalid email format', 400);
            }
            // Check if email already exists
            const existingUser = await db_1.prisma.user.findUnique({ where: { email } });
            if (existingUser) {
                throw new errorMiddleware_1.AppError('Email is already registered', 400);
            }
            const defaultPassword = password || 'Employee@123';
            const hashedPassword = await bcryptjs_1.default.hash(defaultPassword, 10);
            const employee = await db_1.prisma.$transaction(async (tx) => {
                const user = await tx.user.create({
                    data: {
                        fullName: name,
                        email,
                        password: hashedPassword,
                        role: 'EMPLOYEE'
                    }
                });
                return tx.employee.create({
                    data: {
                        userId: user.id,
                        name,
                        email,
                        department,
                        designation
                    }
                });
            });
            return res.status(201).json({
                success: true,
                message: 'Employee created successfully',
                data: employee
            });
        }
        catch (error) {
            return next(error);
        }
    }
    static async update(req, res, next) {
        try {
            const { id } = req.params;
            const { name, email, department, designation } = req.body;
            if (!name || !email || !department || !designation) {
                throw new errorMiddleware_1.AppError('Name, email, department, and designation are required', 400);
            }
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                throw new errorMiddleware_1.AppError('Invalid email format', 400);
            }
            const existingEmployee = await db_1.prisma.employee.findUnique({
                where: { id }
            });
            if (!existingEmployee) {
                throw new errorMiddleware_1.AppError('Employee not found', 404);
            }
            // If email changes, check if it's already taken
            if (email !== existingEmployee.email) {
                const emailTaken = await db_1.prisma.user.findUnique({ where: { email } });
                if (emailTaken) {
                    throw new errorMiddleware_1.AppError('Email is already taken by another user', 400);
                }
            }
            const updatedEmployee = await db_1.prisma.$transaction(async (tx) => {
                // Update user
                await tx.user.update({
                    where: { id: existingEmployee.userId },
                    data: {
                        fullName: name,
                        email
                    }
                });
                // Update employee details
                return tx.employee.update({
                    where: { id },
                    data: {
                        name,
                        email,
                        department,
                        designation
                    }
                });
            });
            return res.status(200).json({
                success: true,
                message: 'Employee updated successfully',
                data: updatedEmployee
            });
        }
        catch (error) {
            return next(error);
        }
    }
    static async delete(req, res, next) {
        try {
            const { id } = req.params;
            const employee = await db_1.prisma.employee.findUnique({
                where: { id }
            });
            if (!employee) {
                throw new errorMiddleware_1.AppError('Employee not found', 404);
            }
            // Delete the user record, which cascades and deletes the employee record
            await db_1.prisma.user.delete({
                where: { id: employee.userId }
            });
            return res.status(200).json({
                success: true,
                message: 'Employee and associated user deleted successfully'
            });
        }
        catch (error) {
            return next(error);
        }
    }
}
exports.EmployeeController = EmployeeController;
