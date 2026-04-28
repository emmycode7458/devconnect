import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { usersApi } from '../api/users';
import { User } from '../types';
import { useAuth } from '../context/AuthContext';

const skillColors = [
  'bg-cyan-400/10 text-cyan-400 border-cyan-400/20',
  'bg-purple-400/10 text-purple-400 border-purple-400/20',
  'bg-green-400/10 text-green-400 border-green-400/20',
  'bg-orange-400/10 text-orange-400 border-orange-400/20',
  'bg-pink-400/10 text-pink-400 border-pink-400/20',
];

function getInitials(name: string) {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

export default function ProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { user: me } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<User | null>(null);
  const [followers, setFollowers] = useState<User[]>([]);
  const [following, setFollowing] = useState<User[]>([]);
  const [tab, setTab] = useState<'followers' | 'following'>('followers');
  const [loading, setLoading] = useState(true);
  const [followLoading, setFollowLoading] = useState(false);

  const isMe = me?.id === id;

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    Promise.all([
      usersApi.getProfile(id),
      usersApi.getFollowers(id),
      usersApi.getFollowing(id),
    ]).then(([p, f, fo]) => {
      setProfile(p);
      setFollowers(f);
      setFollowing(fo);
    }).catch(() => navigate('/explore'))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleFollow = async () => {
    if (!profile) return;
    setFollowLoading(true);
    try {
      if (profile.is_following) {
        await usersApi.unfollow(profile.id);
        setProfile(p => p ? { ...p, is_following: false, followers_count: (p.followers_count ?? 1) - 1 } : p);
      } else {
        await usersApi.follow(profile.id);
        setProfile(p => p ? { ...p, is_following: true, followers_count: (p.followers_count ?? 0) + 1 } : p);
      }
    } catch (err) { console.error(err); }
    finally { setFollowLoading(false); }
  };

  if (loading) return (
    <div className="flex justify-center py-20">
      <div className="w-6 h-6 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!profile) return null;

  return (
    <div className="animate-fade-up">
      {/* Profile header */}
      <div className="rounded-2xl p-8 mb-6"
        style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-5">
            {profile.avatar_url ? (
              <img src={profile.avatar_url} alt={profile.name}
                className="w-20 h-20 rounded-2xl object-cover ring-2"
                style={{ ringColor: 'var(--border)' }} />
            ) : (
              <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-2xl font-display font-bold"
                style={{ background: 'var(--accent-dim)', color: 'var(--accent)', border: '1px solid rgba(34,211,238,0.2)' }}>
                {getInitials(profile.name)}
              </div>
            )}
            <div>
              <h1 className="font-display font-bold text-xl mb-0.5">{profile.name}</h1>
              <p className="font-mono text-sm" style={{ color: 'var(--text-muted)' }}>{profile.email}</p>
              {profile.github_url && (
                <a href={profile.github_url} target="_blank" rel="noreferrer"
                  className="font-mono text-xs mt-1 inline-flex items-center gap-1 transition-colors"
                  style={{ color: 'var(--accent)' }}
                  onClick={e => e.stopPropagation()}>
                  github ↗
                </a>
              )}
            </div>
          </div>

          <div className="flex gap-3">
            {isMe ? (
              <Link to="/profile/me/edit"
                className="px-4 py-2 rounded-lg font-mono text-sm transition-all"
                style={{ border: '1px solid var(--border)', color: 'var(--text-muted)' }}>
                edit profile
              </Link>
            ) : (
              <button onClick={handleFollow} disabled={followLoading}
                className="px-5 py-2 rounded-lg font-mono text-sm transition-all"
                style={profile.is_following
                  ? { border: '1px solid var(--border)', color: 'var(--text-muted)' }
                  : { background: 'var(--accent-dim)', border: '1px solid rgba(34,211,238,0.3)', color: 'var(--accent)' }
                }>
                {followLoading ? '...' : profile.is_following ? 'unfollow' : '+ follow'}
              </button>
            )}
          </div>
        </div>

        {profile.bio && (
          <p className="mt-5 text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>{profile.bio}</p>
        )}

        {profile.skills?.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {profile.skills.map((skill, i) => (
              <span key={skill}
                className={`text-xs font-mono px-2.5 py-1 rounded-lg border ${skillColors[i % skillColors.length]}`}>
                {skill}
              </span>
            ))}
          </div>
        )}

        <div className="mt-5 flex gap-6">
          <div className="text-center">
            <p className="font-display font-bold text-xl">{profile.followers_count ?? 0}</p>
            <p className="font-mono text-xs" style={{ color: 'var(--text-muted)' }}>followers</p>
          </div>
          <div className="text-center">
            <p className="font-display font-bold text-xl">{profile.following_count ?? 0}</p>
            <p className="font-mono text-xs" style={{ color: 'var(--text-muted)' }}>following</p>
          </div>
          <div className="text-center">
            <p className="font-display font-bold text-xl">{profile.skills?.length ?? 0}</p>
            <p className="font-mono text-xs" style={{ color: 'var(--text-muted)' }}>skills</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-4 p-1 rounded-xl w-fit"
        style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
        {(['followers', 'following'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className="px-4 py-2 rounded-lg font-mono text-sm transition-all"
            style={tab === t
              ? { background: 'var(--accent-dim)', color: 'var(--accent)' }
              : { color: 'var(--text-muted)' }
            }>
            {t} ({t === 'followers' ? followers.length : following.length})
          </button>
        ))}
      </div>

      {/* Connection list */}
      <div className="grid gap-3 sm:grid-cols-2">
        {(tab === 'followers' ? followers : following).map(u => (
          <div key={u.id}
            onClick={() => navigate(`/profile/${u.id}`)}
            className="flex items-center gap-3 p-4 rounded-xl cursor-pointer transition-all"
            style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
            onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(34,211,238,0.3)')}
            onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}>
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-display font-bold flex-shrink-0"
              style={{ background: 'var(--accent-dim)', color: 'var(--accent)' }}>
              {getInitials(u.name)}
            </div>
            <div className="min-w-0">
              <p className="font-display font-semibold text-sm truncate">{u.name}</p>
              <p className="font-mono text-xs truncate" style={{ color: 'var(--text-muted)' }}>{u.email}</p>
            </div>
          </div>
        ))}
        {(tab === 'followers' ? followers : following).length === 0 && (
          <p className="col-span-2 text-center py-10 font-mono text-sm" style={{ color: 'var(--text-muted)' }}>
            // no {tab} yet
          </p>
        )}
      </div>
    </div>
  );
}
