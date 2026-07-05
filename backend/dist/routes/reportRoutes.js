"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const ReportController_1 = require("../controllers/ReportController");
const authMiddleware_1 = require("../middlewares/authMiddleware");
const roleMiddleware_1 = require("../middlewares/roleMiddleware");
const router = (0, express_1.Router)();
// Protect all report endpoints - only ADMIN can pull reports
router.use(authMiddleware_1.protect);
router.use((0, roleMiddleware_1.authorize)('ADMIN'));
router.get('/completed', ReportController_1.ReportController.getCompletedReport);
router.get('/pending', ReportController_1.ReportController.getPendingReport);
router.get('/employee-wise', ReportController_1.ReportController.getEmployeeWiseReport);
exports.default = router;
