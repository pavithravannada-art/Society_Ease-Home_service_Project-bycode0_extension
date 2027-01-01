import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { authorize } from '../middleware/authorize.js';
import { validate } from '../middleware/validate.js';
import { createNotice, deleteNotice, listNotices } from '../controllers/noticeController.js';
import { noticeCreateSchema } from '../validators/notice.js';

const router = Router();
router.use(authenticate);
router.get('/', listNotices);
router.post('/', authorize('admin'), validate(noticeCreateSchema), createNotice);
router.delete('/:id', authorize('admin'), deleteNotice);

export default router;
