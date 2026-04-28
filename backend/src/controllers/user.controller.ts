import { Request, Response, NextFunction } from 'express';
import { userService } from '../services/user.service';

export const userController = {
  async getProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const targetId = req.params.id === 'me' ? req.user!.userId : req.params.id;
      const profile = await userService.getProfile(targetId, req.user!.userId);
      res.json(profile);
    } catch (err) { next(err); }
  },

  async updateProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const { name, bio, skills, github_url, avatar_url } = req.body;
      const updated = await userService.updateProfile(req.user!.userId, {
        name, bio, skills, github_url, avatar_url
      });
      res.json(updated);
    } catch (err) { next(err); }
  },

  async explore(req: Request, res: Response, next: NextFunction) {
    try {
      const query = req.query.q as string | undefined;
      const users = await userService.exploreUsers(query, req.user!.userId);
      res.json(users);
    } catch (err) { next(err); }
  },

  async getFollowers(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.params.id === 'me' ? req.user!.userId : req.params.id;
      const followers = await userService.getFollowers(userId);
      res.json(followers);
    } catch (err) { next(err); }
  },

  async getFollowing(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.params.id === 'me' ? req.user!.userId : req.params.id;
      const following = await userService.getFollowing(userId);
      res.json(following);
    } catch (err) { next(err); }
  }
};
