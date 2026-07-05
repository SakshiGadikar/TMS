import { Router } from 'express';
import { NotificationController } from '../controllers/NotificationController';
import { protect } from '../middlewares/authMiddleware';

const router = Router();

router.use(protect as any);

router.get('/', NotificationController.getAll as any);
router.patch('/read-all', NotificationController.markAllAsRead as any);
router.patch('/:id/read', NotificationController.markAsRead as any);

export default router;
