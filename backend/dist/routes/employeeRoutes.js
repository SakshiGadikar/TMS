"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const EmployeeController_1 = require("../controllers/EmployeeController");
const authMiddleware_1 = require("../middlewares/authMiddleware");
const roleMiddleware_1 = require("../middlewares/roleMiddleware");
const router = (0, express_1.Router)();
// Protect all employee routes - only ADMIN can manage employees
router.use(authMiddleware_1.protect);
router.use((0, roleMiddleware_1.authorize)('ADMIN'));
router.get('/', EmployeeController_1.EmployeeController.getAll);
router.get('/:id', EmployeeController_1.EmployeeController.getById);
router.post('/', EmployeeController_1.EmployeeController.create);
router.put('/:id', EmployeeController_1.EmployeeController.update);
router.delete('/:id', EmployeeController_1.EmployeeController.delete);
exports.default = router;
