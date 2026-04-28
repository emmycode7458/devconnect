import { supabase } from '../db/client';
import { User, PublicUser } from '../types';

export const userRepository = {
  async findByEmail(email: string): Promise<User | null> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();
    if (error) return null;
    return data as User;
  },

  async findById(id: string): Promise<User | null> {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single();
    if (error) return null;
    return data as User;
  },

  async create(payload: {
    email: string;
    password_hash: string;
    name: string;
  }): Promise<User> {
    const { data, error } = await supabase
      .from('users')
      .insert(payload)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as User;
  },

  async update(id: string, payload: Partial<Omit<User, 'id' | 'email' | 'password_hash' | 'created_at'>>): Promise<User> {
    const { data, error } = await supabase
      .from('users')
      .update(payload)
      .eq('id', id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as User;
  },

  async searchUsers(query: string, currentUserId: string): Promise<PublicUser[]> {
    const { data, error } = await supabase
      .from('users')
      .select('id, email, name, bio, skills, github_url, avatar_url, created_at')
      .neq('id', currentUserId)
      .or(`name.ilike.%${query}%,email.ilike.%${query}%`)
      .limit(20);
    if (error) throw new Error(error.message);
    return (data || []) as PublicUser[];
  },

  async getAllUsers(currentUserId: string): Promise<PublicUser[]> {
    const { data, error } = await supabase
      .from('users')
      .select('id, email, name, bio, skills, github_url, avatar_url, created_at')
      .neq('id', currentUserId)
      .order('created_at', { ascending: false })
      .limit(50);
    if (error) throw new Error(error.message);
    return (data || []) as PublicUser[];
  }
};
