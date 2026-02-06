import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/jwt.util';

export interface AuthRequest extends Request {
  userId?: string;
  userEmail?: string;
}

export const authenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const accessToken = req.cookies.accessToken;

    if (!accessToken) {
      res.status(401).json({ 
        error: 'Unauthorized: No access token provided',
        code: 'NO_ACCESS_TOKEN'
      });
      return;
    }

    const decoded = verifyAccessToken(accessToken);
    
    req.userId = decoded.userId;
    req.userEmail = decoded.email;
    next();
  } catch (error: any) {
    if (error.name === 'TokenExpiredError') {
      res.status(401).json({ error: 'Token expired', code: 'TOKEN_EXPIRED' });
      return;
    }
    if (error.name === 'JsonWebTokenError') {
      res.status(401).json({ error: 'Invalid token', code: 'INVALID_TOKEN' });
      return;
    }
    res.status(401).json({ error: 'Authentication failed', code: 'AUTH_FAILED' });
  }
};
