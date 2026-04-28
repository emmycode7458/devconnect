import { useState, useEffect, useCallback } from 'react';
import { usersApi } from '../api/users';
import { User } from '../types';
import UserCard from '../components/UserCard';

export default function ExplorePage() {
  const [users, setUsers] = useState<User[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchUsers = useCallback(async (q?: string) => {
    setLoading(true);
    setError('');
    try {
      const data = await usersApi.explore(q);
      setUsers(data);
    } catch {
      setError('Failed to load developers');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  useEffect(() => {
    const timer = setTimeout(() => fetchUsers(query || undefined), 400);
    return () => clearTimeout(timer);
  }, [query, fetchUsers]);

  const handleFollowChange = (id: string, following: boolean) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, is_following: following } : u));
  };

  return (
    <div className="animate-fade-up">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-display font-bold text-2xl mb-1" style={{ color: 'var(--text)' }}>
          explore developers
        </h1>
        <p className="font-mono text-sm" style={{ color: 'var(--text-muted)' }}>
          find and connect with engineers
        </p>
      </div>

      {/* Search */}
      <div className="mb-6 relative">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 font-mono text-sm" style={{ color: 'var(--text-muted)' }}>
          $
        </span>
        <input
          type="text"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="search by name or email..."
          className="w-full pl-8 pr-4 py-3 rounded-xl font-mono text-sm outline-none transition-all"
          style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            color: 'var(--text)',
          }}
          onFocus={e => e.target.style.borderColor = 'var(--accent)'}
          onBlur={e => e.target.style.borderColor = 'var(--border)'}
        />
      </div>

      {/* Results */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-6 h-6 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : error ? (
        <p className="text-center font-mono text-sm" style={{ color: 'var(--red)' }}>{error}</p>
      ) : users.length === 0 ? (
        <div className="text-center py-20">
          <p className="font-mono text-sm" style={{ color: 'var(--text-muted)' }}>
            {query ? `// no results for "${query}"` : '// no other developers yet'}
          </p>
        </div>
      ) : (
        <>
          <p className="font-mono text-xs mb-4" style={{ color: 'var(--text-muted)' }}>
            // {users.length} developer{users.length !== 1 ? 's' : ''} found
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {users.map(user => (
              <UserCard key={user.id} user={user} onFollowChange={handleFollowChange} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
