import { supabase } from './client';

async function migrate() {
  console.log('Running migrations...');

  const { error: e1 } = await supabase.rpc('exec_sql', {
    sql: `
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        name VARCHAR(100) NOT NULL,
        bio TEXT,
        skills TEXT[] DEFAULT '{}',
        github_url VARCHAR(255),
        avatar_url VARCHAR(500),
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    `
  });
  if (e1) console.error('users table error:', e1);
  else console.log('✅ users table ready');

  const { error: e2 } = await supabase.rpc('exec_sql', {
    sql: `
      CREATE TABLE IF NOT EXISTS follows (
        follower_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        following_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        PRIMARY KEY (follower_id, following_id)
      );
    `
  });
  if (e2) console.error('follows table error:', e2);
  else console.log('✅ follows table ready');

  const { error: e3 } = await supabase.rpc('exec_sql', {
    sql: `
      CREATE TABLE IF NOT EXISTS refresh_tokens (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        token VARCHAR(500) NOT NULL,
        expires_at TIMESTAMPTZ NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    `
  });
  if (e3) console.error('refresh_tokens table error:', e3);
  else console.log('✅ refresh_tokens table ready');

  console.log('Migration complete.');
}

migrate().catch(console.error);
