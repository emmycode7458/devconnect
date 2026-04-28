import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { usersApi } from '../api/users';
import { useAuth } from '../context/AuthContext';

export default function EditProfilePage() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '', bio: '', github_url: '', avatar_url: '', skillsInput: '',
  });
  const [skills, setSkills] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        bio: user.bio || '',
        github_url: user.github_url || '',
        avatar_url: user.avatar_url || '',
        skillsInput: '',
      });
      setSkills(user.skills || []);
    }
  }, [user]);

  const addSkill = () => {
    const s = form.skillsInput.trim();
    if (s && !skills.includes(s)) setSkills(p => [...p, s]);
    setForm(p => ({ ...p, skillsInput: '' }));
  };

  const removeSkill = (skill: string) => setSkills(p => p.filter(s => s !== skill));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await usersApi.updateProfile({
        name: form.name,
        bio: form.bio || null,
        github_url: form.github_url || null,
        avatar_url: form.avatar_url || null,
        skills,
      });
      await refreshUser();
      setSuccess(true);
      setTimeout(() => navigate(`/profile/${user?.id}`), 1000);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    background: 'var(--surface-2)', border: '1px solid var(--border)', color: 'var(--text)',
  };

  return (
    <div className="max-w-lg mx-auto animate-fade-up">
      <div className="mb-8">
        <h1 className="font-display font-bold text-2xl mb-1">edit profile</h1>
        <p className="font-mono text-sm" style={{ color: 'var(--text-muted)' }}>update your developer profile</p>
      </div>

      <div className="rounded-2xl p-8" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
        {error && (
          <div className="mb-5 px-4 py-3 rounded-lg font-mono text-sm"
            style={{ background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.2)', color: '#f87171' }}>
            {error}
          </div>
        )}
        {success && (
          <div className="mb-5 px-4 py-3 rounded-lg font-mono text-sm"
            style={{ background: 'rgba(74,222,128,0.1)', border: '1px solid rgba(74,222,128,0.2)', color: '#4ade80' }}>
            ✓ profile updated
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {[
            { key: 'name', label: 'DISPLAY NAME', type: 'text', placeholder: 'Ada Lovelace' },
            { key: 'github_url', label: 'GITHUB URL', type: 'url', placeholder: 'https://github.com/username' },
            { key: 'avatar_url', label: 'AVATAR URL', type: 'url', placeholder: 'https://...' },
          ].map(f => (
            <div key={f.key}>
              <label className="block text-xs font-mono mb-2" style={{ color: 'var(--text-muted)' }}>{f.label}</label>
              <input
                type={f.type}
                value={form[f.key as keyof typeof form]}
                onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                placeholder={f.placeholder}
                className="w-full px-4 py-3 rounded-lg text-sm font-mono outline-none transition-all"
                style={inputStyle}
                onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                onBlur={e => e.target.style.borderColor = 'var(--border)'}
              />
            </div>
          ))}

          <div>
            <label className="block text-xs font-mono mb-2" style={{ color: 'var(--text-muted)' }}>BIO</label>
            <textarea
              value={form.bio}
              onChange={e => setForm(p => ({ ...p, bio: e.target.value }))}
              rows={3}
              placeholder="Tell other devs about yourself..."
              className="w-full px-4 py-3 rounded-lg text-sm font-mono outline-none transition-all resize-none"
              style={inputStyle}
              onFocus={e => e.target.style.borderColor = 'var(--accent)'}
              onBlur={e => e.target.style.borderColor = 'var(--border)'}
            />
          </div>

          {/* Skills */}
          <div>
            <label className="block text-xs font-mono mb-2" style={{ color: 'var(--text-muted)' }}>SKILLS</label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={form.skillsInput}
                onChange={e => setForm(p => ({ ...p, skillsInput: e.target.value }))}
                onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                placeholder="e.g. TypeScript"
                className="flex-1 px-4 py-3 rounded-lg text-sm font-mono outline-none transition-all"
                style={inputStyle}
                onFocus={e => e.target.style.borderColor = 'var(--accent)'}
                onBlur={e => e.target.style.borderColor = 'var(--border)'}
              />
              <button type="button" onClick={addSkill}
                className="px-4 py-3 rounded-lg font-mono text-sm transition-all"
                style={{ background: 'var(--accent-dim)', border: '1px solid rgba(34,211,238,0.3)', color: 'var(--accent)' }}>
                add
              </button>
            </div>
            {skills.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {skills.map(s => (
                  <span key={s}
                    className="flex items-center gap-1.5 text-xs font-mono px-2.5 py-1 rounded-lg"
                    style={{ background: 'var(--accent-dim)', border: '1px solid rgba(34,211,238,0.2)', color: 'var(--accent)' }}>
                    {s}
                    <button type="button" onClick={() => removeSkill(s)}
                      className="opacity-60 hover:opacity-100 transition-opacity leading-none">×</button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => navigate(-1)}
              className="flex-1 py-3 rounded-lg font-mono text-sm transition-all"
              style={{ border: '1px solid var(--border)', color: 'var(--text-muted)' }}>
              cancel
            </button>
            <button type="submit" disabled={loading}
              className="flex-1 py-3 rounded-lg font-mono text-sm font-medium transition-all"
              style={{
                background: loading ? 'var(--accent-dim)' : 'var(--accent)',
                color: loading ? 'var(--accent)' : '#09090b',
              }}>
              {loading ? 'saving...' : 'save_changes()'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
