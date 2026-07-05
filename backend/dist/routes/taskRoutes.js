"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const TaskController_1 = require("../controllers/TaskController");
const authMiddleware_1 = require("../middlewares/authMiddleware");
const uploadMiddleware_1 = require("../middlewares/uploadMiddleware");
const router = (0, express_1.Router)();
// Protect all task endpoints
router.use(authMiddleware_1.protect);
router.get('/', TaskController_1.TaskController.getAll);
router.get('/:id', TaskController_1.TaskController.getById);
router.post('/', uploadMiddleware_1.upload.single('attachment'), TaskController_1.TaskController.create);
router.put('/:id', uploadMiddleware_1.upload.single('attachment'), TaskController_1.TaskController.update);
router.delete('/:id', TaskController_1.TaskController.delete);
exports.default = router;
