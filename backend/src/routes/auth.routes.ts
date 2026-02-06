import { Router } from 'express';
import { getAuthUrl, handleCallback, getUserInfo, refreshAccessToken, logout } from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.get('/google', getAuthUrl);
router.get('/google/callback', handleCallback);
router.get('/me', authenticate, getUserInfo);
router.post('/refresh', refreshAccessToken);
router.post('/logout', authenticate, logout);

export default router;
