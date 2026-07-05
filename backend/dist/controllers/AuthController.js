"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const db_1 = require("../config/db");
const errorMiddleware_1 = require("../middlewares/errorMiddleware");
const JWT_SECRET = process.env.JWT_SECRET || 'etms_super_secure_jwt_secret_2026_assignment_build_9xA7mPq2LkR8';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';
class AuthController {
    static async register(req, res, next) {
        try {
            const { fullName, email, password, confirmPassword, role } = req.body;
            if (!fullName || !email || !password || !confirmPassword || !role) {
                throw new errorMiddleware_1.AppError('All fields are required', 400);
            }
            // Check confirm password
            if (password !== confirmPassword) {
                throw new errorMiddleware_1.AppError('Passwords do not match', 400);
            }
            // Email format check
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                throw new errorMiddleware_1.AppError('Invalid email format', 400);
            }
            // Password format check: min 8 chars, 1 uppercase, 1 lowercase, 1 number
            const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
            if (!passwordRegex.test(password)) {
                throw new errorMiddleware_1.AppError('Password must be at least 8 characters long and contain at least one uppercase letter, one lowercase letter, and one number', 400);
            }
            if (role !== 'ADMIN' && role !== 'EMPLOYEE') {
                throw new errorMiddleware_1.AppError('Invalid role value. Must be ADMIN or EMPLOYEE', 400);
            }
            // Check duplicate email in users
            const existingUser = await db_1.prisma.user.findUnique({
                where: { email }
            });
            if (existingUser) {
                throw new errorMiddleware_1.AppError('Email is already registered', 400);
            }
            // Hash password
            const hashedPassword = await bcryptjs_1.default.hash(password, 10);
            const result = await db_1.prisma.$transaction(async (tx) => {
                const user = await tx.user.create({
                    data: {
                        fullName,
                        email,
                        password: hashedPassword,
                        role
                    }
                });
                if (role === 'EMPLOYEE') {
                    await tx.employee.create({
                        data: {
                            userId: user.id,
                            name: fullName,
                            email: email,
                            department: req.body.department || 'General',
                            designation: req.body.designation || 'Associate'
                        }
                    });
                }
                return user;
            });
            const token = jsonwebtoken_1.default.sign({ id: result.id, email: result.email, role: result.role, fullName: result.fullName }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
            return res.status(201).json({
                success: true,
                message: 'Registration successful',
                token,
                user: {
                    id: result.id,
                    fullName: result.fullName,
                    email: result.email,
                    role: result.role
                }
            });
        }
        catch (error) {
            return next(error);
        }
    }
    static async login(req, res, next) {
        try {
            const { email, password, rememberMe } = req.body;
            if (!email || !password) {
                throw new errorMiddleware_1.AppError('Email and password are required', 400);
            }
            const user = await db_1.prisma.user.findUnique({
                where: { email }
            });
            if (!user || !(await bcryptjs_1.default.compare(password, user.password))) {
                throw new errorMiddleware_1.AppError('Invalid email or password', 401);
            }
            const expiry = rememberMe ? '30d' : JWT_EXPIRES_IN;
            const token = jsonwebtoken_1.default.sign({ id: user.id, email: user.email, role: user.role, fullName: user.fullName }, JWT_SECRET, { expiresIn: expiry });
            return res.status(200).json({
                success: true,
                message: 'Login successful',
                token,
                user: {
                    id: user.id,
                    fullName: user.fullName,
                    email: user.email,
                    role: user.role
                }
            });
        }
        catch (error) {
            return next(error);
        }
    }
    static async me(req, res, next) {
        try {
            if (!req.user) {
                throw new errorMiddleware_1.AppError('Not authenticated', 401);
            }
            const user = await db_1.prisma.user.findUnique({
                where: { id: req.user.id },
                select: {
                    id: true,
                    fullName: true,
                    email: true,
                    role: true,
                    createdAt: true,
                    employee: {
                        select: {
                            id: true,
                            department: true,
                            designation: true
                        }
                    }
                }
            });
            if (!user) {
                throw new errorMiddleware_1.AppError('User not found', 404);
            }
            return res.status(200).json({
                success: true,
                user
            });
        }
        catch (error) {
            return next(error);
        }
    }
}
exports.AuthController = AuthController;
