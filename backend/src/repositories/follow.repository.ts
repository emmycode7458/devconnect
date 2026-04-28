import { supabase } from '../db/client';

export const followRepository = {
  async follow(followerId: string, followingId: string): Promise<void> {
    const { error } = await supabase
      .from('follows')
      .insert({ follower_id: followerId, following_id: followingId });
    if (error) throw new Error(error.message);
  },

  async unfollow(followerId: string, followingId: string): Promise<void> {
    const { error } = await supabase
      .from('follows')
      .delete()
      .eq('follower_id', followerId)
      .eq('following_id', followingId);
    if (error) throw new Error(error.message);
  },

  async isFollowing(followerId: string, followingId: string): Promise<boolean> {
    const { data } = await supabase
      .from('follows')
      .select('follower_id')
      .eq('follower_id', followerId)
      .eq('following_id', followingId)
      .single();
    return !!data;
  },

  async getFollowersCount(userId: string): Promise<number> {
    const { count } = await supabase
      .from('follows')
      .select('*', { count: 'exact', head: true })
      .eq('following_id', userId);
    return count || 0;
  },

  async getFollowingCount(userId: string): Promise<number> {
    const { count } = await supabase
      .from('follows')
      .select('*', { count: 'exact', head: true })
      .eq('follower_id', userId);
    return count || 0;
  },

  async getFollowers(userId: string) {
    const { data, error } = await supabase
      .from('follows')
      .select('follower_id, created_at, users!follows_follower_id_fkey(id, name, email, bio, skills, avatar_url, github_url, created_at)')
      .eq('following_id', userId);
    if (error) throw new Error(error.message);
    return (data || []).map((f: any) => ({ ...f.users, followed_at: f.created_at }));
  },

  async getFollowing(userId: string) {
    const { data, error } = await supabase
      .from('follows')
      .select('following_id, created_at, users!follows_following_id_fkey(id, name, email, bio, skills, avatar_url, github_url, created_at)')
      .eq('follower_id', userId);
    if (error) throw new Error(error.message);
    return (data || []).map((f: any) => ({ ...f.users, followed_at: f.created_at }));
  },

  async getFollowingIds(userId: string): Promise<string[]> {
    const { data } = await supabase
      .from('follows')
      .select('following_id')
      .eq('follower_id', userId);
    return (data || []).map((f: any) => f.following_id);
  }
};
