import { Router } from 'express';
import { TaskController } from '../controllers/TaskController';
import { protect } from '../middlewares/authMiddleware';
import { upload } from '../middlewares/uploadMiddleware';

const router = Router();

// Protect all task endpoints
router.use(protect as any);

router.get('/', TaskController.getAll as any);
router.get('/:id', TaskController.getById as any);
router.post('/', upload.single('attachment'), TaskController.create as any);
router.put('/:id', upload.single('attachment'), TaskController.update as any);
router.delete('/:id', TaskController.delete as any);

export default router;
