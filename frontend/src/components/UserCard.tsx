import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User } from '../types';
import { usersApi } from '../api/users';
import { useAuth } from '../context/AuthContext';

interface Props {
  user: User;
  onFollowChange?: (id: string, following: boolean) => void;
}

function getInitials(name: string) {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

const skillColors = [
  'bg-cyan-400/10 text-cyan-400 border-cyan-400/20',
  'bg-purple-400/10 text-purple-400 border-purple-400/20',
  'bg-green-400/10 text-green-400 border-green-400/20',
  'bg-orange-400/10 text-orange-400 border-orange-400/20',
  'bg-pink-400/10 text-pink-400 border-pink-400/20',
];

export default function UserCard({ user, onFollowChange }: Props) {
  const { user: me } = useAuth();
  const [isFollowing, setIsFollowing] = useState(user.is_following ?? false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleFollow = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setLoading(true);
    try {
      if (isFollowing) {
        await usersApi.unfollow(user.id);
        setIsFollowing(false);
        onFollowChange?.(user.id, false);
      } else {
        await usersApi.follow(user.id);
        setIsFollowing(true);
        onFollowChange?.(user.id, true);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const isMe = me?.id === user.id;

  return (
    <div
      onClick={() => navigate(`/profile/${user.id}`)}
      className="cursor-pointer rounded-xl p-5 transition-all duration-200 hover:translate-y-[-2px]"
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        boxShadow: 'none',
      }}
      onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(34,211,238,0.3)')}
      onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          {user.avatar_url ? (
            <img src={user.avatar_url} alt={user.name}
              className="w-11 h-11 rounded-full object-cover ring-2 ring-zinc-800" />
          ) : (
            <div className="w-11 h-11 rounded-full flex items-center justify-center text-sm font-display font-bold"
              style={{ background: 'var(--accent-dim)', color: 'var(--accent)', border: '1px solid rgba(34,211,238,0.2)' }}>
              {getInitials(user.name)}
            </div>
          )}
          <div>
            <p className="font-display font-semibold text-sm" style={{ color: 'var(--text)' }}>{user.name}</p>
            <p className="font-mono text-xs" style={{ color: 'var(--text-muted)' }}>{user.email}</p>
          </div>
        </div>
        {!isMe && (
          <button
            onClick={handleFollow}
            disabled={loading}
            className="text-xs font-mono px-3 py-1.5 rounded-lg transition-all duration-150"
            style={isFollowing
              ? { background: 'transparent', border: '1px solid var(--border)', color: 'var(--text-muted)' }
              : { background: 'var(--accent-dim)', border: '1px solid rgba(34,211,238,0.3)', color: 'var(--accent)' }
            }>
            {loading ? '...' : isFollowing ? 'unfollow' : 'follow'}
          </button>
        )}
      </div>

      {user.bio && (
        <p className="mt-3 text-sm leading-relaxed line-clamp-2" style={{ color: 'var(--text-muted)' }}>
          {user.bio}
        </p>
      )}

      {user.skills?.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {user.skills.slice(0, 5).map((skill, i) => (
            <span key={skill}
              className={`text-xs font-mono px-2 py-0.5 rounded border ${skillColors[i % skillColors.length]}`}>
              {skill}
            </span>
          ))}
          {user.skills.length > 5 && (
            <span className="text-xs font-mono px-2 py-0.5 rounded"
              style={{ color: 'var(--text-muted)', background: 'var(--surface-2)' }}>
              +{user.skills.length - 5}
            </span>
          )}
        </div>
      )}

      <div className="mt-3 flex gap-4">
        <span className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
          <span style={{ color: 'var(--text)' }} className="font-semibold">{user.followers_count ?? 0}</span> followers
        </span>
        <span className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
          <span style={{ color: 'var(--text)' }} className="font-semibold">{user.following_count ?? 0}</span> following
        </span>
      </div>
    </div>
  );
}
