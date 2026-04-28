import { followRepository } from '../repositories/follow.repository';
import { userRepository } from '../repositories/user.repository';

export const followService = {
  async follow(followerId: string, followingId: string) {
    if (followerId === followingId) throw new Error('Cannot follow yourself');
    const target = await userRepository.findById(followingId);
    if (!target) throw new Error('User not found');
    const already = await followRepository.isFollowing(followerId, followingId);
    if (already) throw new Error('Already following');
    await followRepository.follow(followerId, followingId);
    return { message: 'Followed successfully' };
  },

  async unfollow(followerId: string, followingId: string) {
    const following = await followRepository.isFollowing(followerId, followingId);
    if (!following) throw new Error('Not following this user');
    await followRepository.unfollow(followerId, followingId);
    return { message: 'Unfollowed successfully' };
  }
};
