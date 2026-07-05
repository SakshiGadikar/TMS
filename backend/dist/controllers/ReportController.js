"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportController = void 0;
const db_1 = require("../config/db");
const exceljs_1 = __importDefault(require("exceljs"));
// Helper to escape fields for CSV format
const toCsvRow = (arr) => {
    return arr.map(val => {
        const text = val === null || val === undefined ? '' : String(val);
        const escaped = text.replace(/"/g, '""');
        return `"${escaped}"`;
    }).join(',') + '\r\n';
};
class ReportController {
    static async getCompletedReport(req, res, next) {
        try {
            const format = req.query.format || 'json';
            const tasks = await db_1.prisma.task.findMany({
                where: { status: 'COMPLETED' },
                include: {
                    assignedEmployee: {
                        select: { name: true, email: true, department: true }
                    }
                },
                orderBy: { updatedAt: 'desc' }
            });
            if (format === 'csv') {
                res.setHeader('Content-Type', 'text/csv');
                res.setHeader('Content-Disposition', 'attachment; filename=completed_tasks_report.csv');
                let csvContent = toCsvRow(['Task ID', 'Title', 'Description', 'Priority', 'Start Date', 'Due Date', 'Completed Date', 'Employee Name', 'Employee Email', 'Department']);
                tasks.forEach(t => {
                    csvContent += toCsvRow([
                        t.id,
                        t.title,
                        t.description,
                        t.priority,
                        t.startDate.toLocaleDateString(),
                        t.dueDate.toLocaleDateString(),
                        t.updatedAt.toLocaleDateString(),
                        t.assignedEmployee.name,
                        t.assignedEmployee.email,
                        t.assignedEmployee.department
                    ]);
                });
                return res.status(200).send(csvContent);
            }
            if (format === 'excel') {
                const workbook = new exceljs_1.default.Workbook();
                const worksheet = workbook.addWorksheet('Completed Tasks');
                worksheet.columns = [
                    { header: 'Task ID', key: 'id', width: 36 },
                    { header: 'Title', key: 'title', width: 25 },
                    { header: 'Description', key: 'description', width: 40 },
                    { header: 'Priority', key: 'priority', width: 12 },
                    { header: 'Start Date', key: 'startDate', width: 15 },
                    { header: 'Due Date', key: 'dueDate', width: 15 },
                    { header: 'Completed Date', key: 'completedDate', width: 15 },
                    { header: 'Employee Name', key: 'empName', width: 20 },
                    { header: 'Employee Email', key: 'empEmail', width: 25 },
                    { header: 'Department', key: 'dept', width: 20 }
                ];
                tasks.forEach(t => {
                    worksheet.addRow({
                        id: t.id,
                        title: t.title,
                        description: t.description,
                        priority: t.priority,
                        startDate: t.startDate.toLocaleDateString(),
                        dueDate: t.dueDate.toLocaleDateString(),
                        completedDate: t.updatedAt.toLocaleDateString(),
                        empName: t.assignedEmployee.name,
                        empEmail: t.assignedEmployee.email,
                        dept: t.assignedEmployee.department
                    });
                });
                res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
                res.setHeader('Content-Disposition', 'attachment; filename=completed_tasks_report.xlsx');
                await workbook.xlsx.write(res);
                return res.end();
            }
            // Default JSON
            return res.status(200).json({
                success: true,
                data: tasks
            });
        }
        catch (error) {
            return next(error);
        }
    }
    static async getPendingReport(req, res, next) {
        try {
            const format = req.query.format || 'json';
            const tasks = await db_1.prisma.task.findMany({
                where: {
                    status: { in: ['PENDING', 'IN_PROGRESS'] }
                },
                include: {
                    assignedEmployee: {
                        select: { name: true, email: true, department: true }
                    }
                },
                orderBy: { dueDate: 'asc' }
            });
            if (format === 'csv') {
                res.setHeader('Content-Type', 'text/csv');
                res.setHeader('Content-Disposition', 'attachment; filename=pending_tasks_report.csv');
                let csvContent = toCsvRow(['Task ID', 'Title', 'Description', 'Status', 'Priority', 'Start Date', 'Due Date', 'Employee Name', 'Employee Email', 'Department']);
                tasks.forEach(t => {
                    csvContent += toCsvRow([
                        t.id,
                        t.title,
                        t.description,
                        t.status,
                        t.priority,
                        t.startDate.toLocaleDateString(),
                        t.dueDate.toLocaleDateString(),
                        t.assignedEmployee.name,
                        t.assignedEmployee.email,
                        t.assignedEmployee.department
                    ]);
                });
                return res.status(200).send(csvContent);
            }
            if (format === 'excel') {
                const workbook = new exceljs_1.default.Workbook();
                const worksheet = workbook.addWorksheet('Pending Tasks');
                worksheet.columns = [
                    { header: 'Task ID', key: 'id', width: 36 },
                    { header: 'Title', key: 'title', width: 25 },
                    { header: 'Description', key: 'description', width: 40 },
                    { header: 'Status', key: 'status', width: 15 },
                    { header: 'Priority', key: 'priority', width: 12 },
                    { header: 'Start Date', key: 'startDate', width: 15 },
                    { header: 'Due Date', key: 'dueDate', width: 15 },
                    { header: 'Employee Name', key: 'empName', width: 20 },
                    { header: 'Employee Email', key: 'empEmail', width: 25 },
                    { header: 'Department', key: 'dept', width: 20 }
                ];
                tasks.forEach(t => {
                    worksheet.addRow({
                        id: t.id,
                        title: t.title,
                        description: t.description,
                        status: t.status,
                        priority: t.priority,
                        startDate: t.startDate.toLocaleDateString(),
                        dueDate: t.dueDate.toLocaleDateString(),
                        empName: t.assignedEmployee.name,
                        empEmail: t.assignedEmployee.email,
                        dept: t.assignedEmployee.department
                    });
                });
                res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
                res.setHeader('Content-Disposition', 'attachment; filename=pending_tasks_report.xlsx');
                await workbook.xlsx.write(res);
                return res.end();
            }
            return res.status(200).json({
                success: true,
                data: tasks
            });
        }
        catch (error) {
            return next(error);
        }
    }
    static async getEmployeeWiseReport(req, res, next) {
        try {
            const format = req.query.format || 'json';
            const employees = await db_1.prisma.employee.findMany({
                include: {
                    tasks: true
                }
            });
            const reportData = employees.map(emp => {
                const totalTasks = emp.tasks.length;
                const pending = emp.tasks.filter(t => t.status === 'PENDING').length;
                const inProgress = emp.tasks.filter(t => t.status === 'IN_PROGRESS').length;
                const completed = emp.tasks.filter(t => t.status === 'COMPLETED').length;
                const now = new Date();
                const overdue = emp.tasks.filter(t => t.status !== 'COMPLETED' && t.dueDate < now).length;
                return {
                    employeeId: emp.id,
                    name: emp.name,
                    email: emp.email,
                    department: emp.department,
                    designation: emp.designation,
                    totalTasks,
                    pending,
                    inProgress,
                    completed,
                    overdue
                };
            });
            if (format === 'csv') {
                res.setHeader('Content-Type', 'text/csv');
                res.setHeader('Content-Disposition', 'attachment; filename=employee_wise_report.csv');
                let csvContent = toCsvRow(['Employee ID', 'Name', 'Email', 'Department', 'Designation', 'Total Tasks', 'Pending', 'In Progress', 'Completed', 'Overdue']);
                reportData.forEach(r => {
                    csvContent += toCsvRow([
                        r.employeeId,
                        r.name,
                        r.email,
                        r.department,
                        r.designation,
                        r.totalTasks,
                        r.pending,
                        r.inProgress,
                        r.completed,
                        r.overdue
                    ]);
                });
                return res.status(200).send(csvContent);
            }
            if (format === 'excel') {
                const workbook = new exceljs_1.default.Workbook();
                const worksheet = workbook.addWorksheet('Employee Wise Tasks');
                worksheet.columns = [
                    { header: 'Employee ID', key: 'employeeId', width: 36 },
                    { header: 'Name', key: 'name', width: 20 },
                    { header: 'Email', key: 'email', width: 25 },
                    { header: 'Department', key: 'department', width: 20 },
                    { header: 'Designation', key: 'designation', width: 20 },
                    { header: 'Total Tasks', key: 'totalTasks', width: 15 },
                    { header: 'Pending', key: 'pending', width: 12 },
                    { header: 'In Progress', key: 'inProgress', width: 12 },
                    { header: 'Completed', key: 'completed', width: 12 },
                    { header: 'Overdue', key: 'overdue', width: 12 }
                ];
                reportData.forEach(r => {
                    worksheet.addRow(r);
                });
                res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
                res.setHeader('Content-Disposition', 'attachment; filename=employee_wise_report.xlsx');
                await workbook.xlsx.write(res);
                return res.end();
            }
            return res.status(200).json({
                success: true,
                data: reportData
            });
        }
        catch (error) {
            return next(error);
        }
    }
}
exports.ReportController = ReportController;
