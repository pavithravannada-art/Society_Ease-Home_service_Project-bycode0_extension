import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/authorize.js';
import { listStaff } from '../controllers/userController.js';

const router = Router();
router.get('/staff', authenticate, authorize('admin'), listStaff);

export default router;
