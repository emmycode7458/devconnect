export interface User {
  id: string;
  email: string;
  name: string;
  bio: string | null;
  skills: string[];
  github_url: string | null;
  avatar_url: string | null;
  created_at: string;
  followers_count?: number;
  following_count?: number;
  is_following?: boolean;
}
