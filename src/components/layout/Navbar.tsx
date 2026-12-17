import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Layers, LogOut, Plus } from 'lucide-react';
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

  const isDashboard = location.pathname === '/dashboard';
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
              <Link
                to="/dashboard"
                className="relative rounded-lg px-3 py-1.5 text-sm font-medium transition-colors"
              >
                {isDashboard && (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-lg border border-white/10 bg-white/[0.07]"
                  />
                )}
                <span
                  className={`relative z-10 ${
                    isDashboard
                      ? 'text-[var(--text-ivory)]'
                      : 'text-[var(--text-stone)] hover:text-[var(--text-ivory)]'
                  }`}
                >
                  Dashboard
                </span>
              </Link>

              <Link
                to="/generate"
                className="btn-clay inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-sm font-medium shadow-sm"
              >
                <Plus className="h-4 w-4" strokeWidth={2} />
                <span>Generate AI Site</span>
              </Link>

              <div className="hidden items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1 text-xs text-[var(--text-stone)] md:flex">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-sage)]" />
                <span className="max-w-[180px] truncate">{user.email}</span>
              </div>

              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.09] bg-white/[0.03] px-3 py-1.5 text-sm font-medium text-[var(--text-stone)] transition hover:border-white/20 hover:bg-white/[0.07] hover:text-[var(--text-ivory)]"
              >
                <LogOut className="h-3.5 w-3.5" strokeWidth={1.8} />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  isLogin
                    ? 'bg-white/[0.07] text-[var(--text-ivory)]'
                    : 'text-[var(--text-stone)] hover:text-[var(--text-ivory)]'
                }`}
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="btn-clay rounded-lg px-4 py-1.5 text-sm font-medium shadow-sm"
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