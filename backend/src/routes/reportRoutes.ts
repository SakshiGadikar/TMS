import { Router } from 'express';
import { ReportController } from '../controllers/ReportController';
import { protect } from '../middlewares/authMiddleware';
import { authorize } from '../middlewares/roleMiddleware';

const router = Router();

// Protect all report endpoints - only ADMIN can pull reports
router.use(protect as any);
router.use(authorize('ADMIN') as any);

router.get('/completed', ReportController.getCompletedReport as any);
router.get('/pending', ReportController.getPendingReport as any);
router.get('/employee-wise', ReportController.getEmployeeWiseReport as any);

export default router;
