import { Request, Response, NextFunction } from 'express';

export const errorHandler = (err: Error, req: Request, res: Response, next: NextFunction): void => {
  console.error(`[Error] ${err.message}`);
  const statusMap: Record<string, number> = {
    'Email already in use': 409,
    'Invalid credentials': 401,
    'User not found': 404,
    'Cannot follow yourself': 400,
    'Already following': 409,
    'Not following this user': 400,
    'Invalid refresh token': 401,
  };
  const status = statusMap[err.message] || 500;
  res.status(status).json({ error: err.message || 'Internal server error' });
};
