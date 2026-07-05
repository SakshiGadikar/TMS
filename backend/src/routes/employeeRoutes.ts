import { Router } from 'express';
import { EmployeeController } from '../controllers/EmployeeController';
import { protect } from '../middlewares/authMiddleware';
import { authorize } from '../middlewares/roleMiddleware';

const router = Router();

// Protect all employee routes - only ADMIN can manage employees
router.use(protect as any);
router.use(authorize('ADMIN') as any);

router.get('/', EmployeeController.getAll);
router.get('/:id', EmployeeController.getById);
router.post('/', EmployeeController.create);
router.put('/:id', EmployeeController.update);
router.delete('/:id', EmployeeController.delete);

export default router;
