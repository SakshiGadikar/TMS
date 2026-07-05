import { Router } from 'express';
import { DashboardController } from '../controllers/DashboardController';
import { protect } from '../middlewares/authMiddleware';

const router = Router();

router.use(protect as any);
router.get('/stats', DashboardController.getStats as any);

export default router;
