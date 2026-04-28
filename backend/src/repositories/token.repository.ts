import { supabase } from '../db/client';

export const tokenRepository = {
  async save(userId: string, token: string, expiresAt: Date): Promise<void> {
    const { error } = await supabase
      .from('refresh_tokens')
      .insert({ user_id: userId, token, expires_at: expiresAt.toISOString() });
    if (error) throw new Error(error.message);
  },

  async find(token: string) {
    const { data } = await supabase
      .from('refresh_tokens')
      .select('*')
      .eq('token', token)
      .gt('expires_at', new Date().toISOString())
      .single();
    return data;
  },

  async delete(token: string): Promise<void> {
    await supabase.from('refresh_tokens').delete().eq('token', token);
  },

  async deleteAllForUser(userId: string): Promise<void> {
    await supabase.from('refresh_tokens').delete().eq('user_id', userId);
  }
};
