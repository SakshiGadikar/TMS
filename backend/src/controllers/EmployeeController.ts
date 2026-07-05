import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../config/db';
import { AppError } from '../middlewares/errorMiddleware';

export class EmployeeController {
  static async getAll(req: Request, res: Response, next: NextFunction) {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const search = (req.query.search as string) || '';
      const sortBy = (req.query.sortBy as string) || 'createdAt';
      const sortOrder = (req.query.sortOrder as string) || 'desc';

      const skip = (page - 1) * limit;

      const where: any = {};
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
        prisma.employee.findMany({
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
        prisma.employee.count({ where })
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
    } catch (error) {
      return next(error);
    }
  }

  static async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const employee = await prisma.employee.findUnique({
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
        throw new AppError('Employee not found', 404);
      }

      return res.status(200).json({
        success: true,
        data: employee
      });
    } catch (error) {
      return next(error);
    }
  }

  static async create(req: Request, res: Response, next: NextFunction) {
    try {
      const { name, email, department, designation, password } = req.body;

      if (!name || !email || !department || !designation) {
        throw new AppError('Name, email, department, and designation are required', 400);
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        throw new AppError('Invalid email format', 400);
      }

      // Check if email already exists
      const existingUser = await prisma.user.findUnique({ where: { email } });
      if (existingUser) {
        throw new AppError('Email is already registered', 400);
      }

      const defaultPassword = password || 'Employee@123';
      const hashedPassword = await bcrypt.hash(defaultPassword, 10);

      const employee = await prisma.$transaction(async (tx) => {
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
    } catch (error) {
      return next(error);
    }
  }

  static async update(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { name, email, department, designation } = req.body;

      if (!name || !email || !department || !designation) {
        throw new AppError('Name, email, department, and designation are required', 400);
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        throw new AppError('Invalid email format', 400);
      }

      const existingEmployee = await prisma.employee.findUnique({
        where: { id }
      });
      if (!existingEmployee) {
        throw new AppError('Employee not found', 404);
      }

      // If email changes, check if it's already taken
      if (email !== existingEmployee.email) {
        const emailTaken = await prisma.user.findUnique({ where: { email } });
        if (emailTaken) {
          throw new AppError('Email is already taken by another user', 400);
        }
      }

      const updatedEmployee = await prisma.$transaction(async (tx) => {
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
    } catch (error) {
      return next(error);
    }
  }

  static async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;

      const employee = await prisma.employee.findUnique({
        where: { id }
      });

      if (!employee) {
        throw new AppError('Employee not found', 404);
      }

      // Delete the user record, which cascades and deletes the employee record
      await prisma.user.delete({
        where: { id: employee.userId }
      });

      return res.status(200).json({
        success: true,
        message: 'Employee and associated user deleted successfully'
      });
    } catch (error) {
      return next(error);
    }
  }
}
