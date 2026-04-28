import { Router } from 'express';
import { userController } from '../controllers/user.controller';
import { followController } from '../controllers/follow.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/explore', userController.explore);
router.get('/:id', userController.getProfile);
router.patch('/me/profile', userController.updateProfile);
router.get('/:id/followers', userController.getFollowers);
router.get('/:id/following', userController.getFollowing);
router.post('/:id/follow', followController.follow);
router.delete('/:id/follow', followController.unfollow);

export default router;
