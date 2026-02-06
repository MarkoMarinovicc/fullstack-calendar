import { Router } from 'express';
import {
  getEvents,
  createEvent
} from '../controllers/event.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.get('/', authenticate, getEvents);
router.post('/', authenticate, createEvent);

export default router;
