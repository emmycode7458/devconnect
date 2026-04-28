import { Request, Response, NextFunction } from 'express';
import { followService } from '../services/follow.service';

export const followController = {
  async follow(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await followService.follow(req.user!.userId, req.params.id);
      res.status(201).json(result);
    } catch (err) { next(err); }
  },

  async unfollow(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await followService.unfollow(req.user!.userId, req.params.id);
      res.json(result);
    } catch (err) { next(err); }
  }
};
