import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Layers, LogOut } from 'lucide-react';
import { toast } from 'sonner';
import { useAuthStore } from '../../stores/authStore';

export function Navbar() {
  const { user, signOut } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSignOut = async () => {
    await signOut();
    toast.success('Signed out');
    navigate('/login');
  };

  const isLogin = location.pathname === '/login';

  return (
    <header className="glass-nav sticky top-0 z-30">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link
          to={user ? '/dashboard' : '/'}
          className="group flex items-center gap-2.5 text-[15px] font-semibold tracking-tight text-[var(--text-ivory)]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-[var(--accent-clay)] shadow-inner transition-colors duration-200 group-hover:border-[var(--accent-clay)]/50 group-hover:bg-[var(--accent-clay)]/10">
            <Layers className="h-4 w-4" strokeWidth={1.8} />
          </span>
          <span className="flex items-baseline gap-1.5">
            PixelForge
            <span className="font-mono-code rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-[var(--text-stone)]">
              Studio
            </span>
          </span>
        </Link>

        <nav className="flex items-center gap-2 sm:gap-3">
          {user ? (
            <>
              <div className="hidden items-center gap-2 rounded-full border border-white/[0.09] bg-white/[0.04] px-3.5 py-1.5 text-xs text-[var(--text-stone)] backdrop-blur-md sm:flex">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-sage)]" />
                <span className="max-w-[200px] truncate">{user.email}</span>
              </div>

              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/[0.1] bg-white/[0.04] px-3.5 py-1.5 text-sm font-medium text-[var(--text-stone)] backdrop-blur-md transition hover:border-white/20 hover:bg-white/[0.09] hover:text-[var(--text-ivory)]"
              >
                <LogOut className="h-3.5 w-3.5" strokeWidth={1.8} />
                <span>Sign out</span>
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className={`rounded-xl px-3.5 py-1.5 text-sm font-medium transition ${
                  isLogin
                    ? 'border border-white/10 bg-white/[0.07] text-[var(--text-ivory)]'
                    : 'text-[var(--text-stone)] hover:text-[var(--text-ivory)]'
                }`}
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="btn-clay rounded-xl px-4 py-1.5 text-sm font-medium shadow-sm"
              >
                Get started
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}