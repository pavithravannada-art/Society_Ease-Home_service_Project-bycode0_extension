import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import {
  assignService,
  createService,
  getService,
  listServices,
  updateServiceStatus,
} from '../controllers/serviceController.js';
import {
  serviceAssignSchema,
  serviceCreateSchema,
  serviceStatusSchema,
} from '../validators/service.js';

const router = Router();
router.use(authenticate);
router.get('/', listServices);
router.post('/', authorize('resident', 'admin'), validate(serviceCreateSchema), createService);
router.get('/:id', getService);
router.patch('/:id/status', validate(serviceStatusSchema), updateServiceStatus);
router.patch('/:id/assign', authorize('admin'), validate(serviceAssignSchema), assignService);

export default router;
