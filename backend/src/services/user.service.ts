import { userRepository } from '../repositories/user.repository';
import { followRepository } from '../repositories/follow.repository';
import { PublicUser } from '../types';

export const userService = {
  async getProfile(targetId: string, currentUserId: string): Promise<PublicUser> {
    const user = await userRepository.findById(targetId);
    if (!user) throw new Error('User not found');

    const [followers_count, following_count, is_following] = await Promise.all([
      followRepository.getFollowersCount(targetId),
      followRepository.getFollowingCount(targetId),
      followRepository.isFollowing(currentUserId, targetId),
    ]);

    const { password_hash: _, ...publicUser } = user;
    return { ...publicUser, followers_count, following_count, is_following };
  },

  async updateProfile(userId: string, updates: {
    name?: string;
    bio?: string;
    skills?: string[];
    github_url?: string;
    avatar_url?: string;
  }) {
    const user = await userRepository.update(userId, updates);
    const { password_hash: _, ...publicUser } = user;
    return publicUser;
  },

  async exploreUsers(query: string | undefined, currentUserId: string): Promise<PublicUser[]> {
    const users = query
      ? await userRepository.searchUsers(query, currentUserId)
      : await userRepository.getAllUsers(currentUserId);

    const followingIds = await followRepository.getFollowingIds(currentUserId);
    const followingSet = new Set(followingIds);

    return Promise.all(users.map(async (user) => {
      const [followers_count, following_count] = await Promise.all([
        followRepository.getFollowersCount(user.id),
        followRepository.getFollowingCount(user.id),
      ]);
      return { ...user, followers_count, following_count, is_following: followingSet.has(user.id) };
    }));
  },

  async getFollowers(userId: string) {
    return followRepository.getFollowers(userId);
  },

  async getFollowing(userId: string) {
    return followRepository.getFollowing(userId);
  }
};
