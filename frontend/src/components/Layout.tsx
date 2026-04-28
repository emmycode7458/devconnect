import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      {/* Top nav */}
      <nav style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)' }}
        className="sticky top-0 z-50 px-6 py-3 flex items-center justify-between">
        <span className="font-display font-bold text-lg tracking-tight" style={{ color: 'var(--accent)' }}>
          DevConnect 
        </span>
        <div className="flex items-center gap-6">
          <NavLink to="/explore"
            className={({ isActive }) =>
              `text-sm font-mono transition-colors ${isActive ? 'text-cyan-400' : 'text-zinc-400 hover:text-zinc-100'}`}>
            explore
          </NavLink>
          <NavLink to={`/profile/${user?.id}`}
            className={({ isActive }) =>
              `text-sm font-mono transition-colors ${isActive ? 'text-cyan-400' : 'text-zinc-400 hover:text-zinc-100'}`}>
            profile
          </NavLink>
          <button onClick={handleLogout}
            className="text-sm font-mono text-zinc-500 hover:text-red-400 transition-colors">
            logout
          </button>
        </div>
      </nav>
      <main className="max-w-4xl mx-auto px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
