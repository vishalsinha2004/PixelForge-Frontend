import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  Layers,
  LogIn,
  LogOut,
  Mail,
  ShieldCheck,
  User,
  UserPlus,
} from 'lucide-react';
import { toast } from 'sonner';
import { useAuthStore } from '../../stores/authStore';

interface AuthUserLike {
  email?: string | null;
  user_metadata?: Record<string, unknown>;
}

function getDisplayName(user: AuthUserLike | null): string {
  const fullName =
    typeof user?.user_metadata?.full_name === 'string'
      ? user.user_metadata.full_name
      : typeof user?.user_metadata?.name === 'string'
        ? user.user_metadata.name
        : '';

  if (fullName.trim()) return fullName.trim();

  if (user?.email) {
    const handle = user.email.split('@')[0] ?? 'User';
    return handle
      .replace(/[._-]+/g, ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase());
  }

  return 'Studio User';
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'PF';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function getRouteLabel(pathname: string): string {
  if (pathname.startsWith('/dashboard')) return 'Dashboard';
  if (pathname.startsWith('/generate')) return 'AI Studio';
  if (pathname.startsWith('/editor')) return 'Code Editor';
  if (pathname.startsWith('/login')) return 'Sign In';
  if (pathname.startsWith('/register')) return 'Create Account';
  return 'Workspace';
}

export function Navbar() {
  const { user, signOut } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const authUser = (user as AuthUserLike | null) ?? null;
  const displayName = getDisplayName(authUser);
  const initials = getInitials(displayName);
  const routeLabel = getRouteLabel(location.pathname);

  // Close profile menu on route navigation
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  // Close profile menu on outside click or Escape key
  useEffect(() => {
    if (!menuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const handleSignOut = async () => {
    setMenuOpen(false);
    await signOut();
    toast.success('Signed out');
    navigate('/login');
  };

  return (
    <header className="pointer-events-none sticky top-0 z-40 px-4 pt-3 sm:px-6">
      <div className="pointer-events-auto mx-auto flex h-14 max-w-7xl items-center justify-between rounded-2xl border border-white/[0.14] bg-black/65 px-3.5 shadow-[0_14px_42px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-2xl sm:px-5">
        {/* Left: Brand Logo */}
        <Link
          to={user ? '/dashboard' : '/'}
          className="group flex items-center gap-2.5 text-[15px] font-bold tracking-tight text-white"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white text-black shadow-[0_4px_16px_rgba(255,255,255,0.18)] transition-transform duration-200 group-hover:scale-105">
            <Layers className="h-4 w-4" strokeWidth={2} />
          </span>
          <span className="flex items-center gap-2">
            <span>PixelForge</span>
            <span className="font-mono-code rounded-full border border-white/[0.16] bg-white/[0.07] px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-neutral-300">
              Studio
            </span>
          </span>
        </Link>

        {/* Center: Minimal Active Route Pill */}
        <div className="hidden items-center gap-2 rounded-full border border-white/[0.12] bg-white/[0.04] px-3.5 py-1 md:flex">
          <span className="h-1.5 w-1.5 rounded-full bg-white" />
          <span className="font-mono-code text-[11px] font-medium uppercase tracking-[0.14em] text-neutral-300">
            {routeLabel}
          </span>
        </div>

        {/* Right: Profile Icon & Popover Menu */}
        <div ref={menuRef} className="relative">
          <button
            ref={triggerRef}
            type="button"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            aria-label="Open account menu"
            onClick={() => setMenuOpen((prev) => !prev)}
            className={`inline-flex items-center gap-2 rounded-full border py-1 pl-1 pr-2.5 transition duration-200 ${
              menuOpen
                ? 'border-white bg-white/[0.14] text-white shadow-[0_0_0_3px_rgba(255,255,255,0.12)]'
                : 'border-white/[0.16] bg-white/[0.06] text-neutral-200 hover:border-white/40 hover:bg-white/[0.11] hover:text-white'
            }`}
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-xs font-bold text-black">
              {user ? (
                initials
              ) : (
                <User className="h-3.5 w-3.5" strokeWidth={2.2} />
              )}
            </span>

            <span className="hidden max-w-[110px] truncate text-xs font-semibold text-white sm:inline">
              {user ? displayName : 'Account'}
            </span>

            <ChevronDown
              className={`h-3.5 w-3.5 text-neutral-400 transition-transform duration-200 ${
                menuOpen ? 'rotate-180 text-white' : ''
              }`}
            />
          </button>

          <AnimatePresence>
            {menuOpen && (
              <motion.div
                role="menu"
                aria-label="Profile menu"
                initial={{ opacity: 0, y: 8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.97 }}
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                className="absolute right-0 mt-3 w-72 overflow-hidden rounded-2xl border border-white/[0.16] bg-[#0a0a0a]/95 p-2 shadow-[0_24px_60px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-2xl"
              >
                {user ? (
                  <>
                    {/* 30% Frosted White Identity Card */}
                    <div className="rounded-xl border border-white/80 bg-white/[0.92] p-3.5 text-black shadow-sm">
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-black text-sm font-bold text-white">
                          {initials}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <p className="truncate text-sm font-bold text-black">
                              {displayName}
                            </p>
                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-black" />
                          </div>
                          <p className="mt-0.5 truncate text-xs text-neutral-600">
                            {authUser?.email || 'Signed in'}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Account Details */}
                    <div className="mt-2 space-y-1 px-1 py-1.5">
                      <div className="flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs text-neutral-300">
                        <User className="h-3.5 w-3.5 shrink-0 text-neutral-400" />
                        <span className="text-neutral-500">Name</span>
                        <span className="ml-auto truncate font-medium text-white">
                          {displayName}
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs text-neutral-300">
                        <Mail className="h-3.5 w-3.5 shrink-0 text-neutral-400" />
                        <span className="text-neutral-500">Email</span>
                        <span className="ml-auto max-w-[155px] truncate font-medium text-white">
                          {authUser?.email || '—'}
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-xs text-neutral-300">
                        <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-neutral-400" />
                        <span className="text-neutral-500">Status</span>
                        <span className="font-mono-code ml-auto rounded-full border border-white/[0.14] bg-white/[0.06] px-2 py-0.5 text-[10px] text-white">
                          Active
                        </span>
                      </div>
                    </div>

                    {/* Sign Out Action */}
                    <div className="mt-1 border-t border-white/[0.1] pt-2">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={handleSignOut}
                        className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/[0.14] bg-white/[0.06] px-3.5 py-2 text-xs font-semibold text-white transition hover:border-white hover:bg-white hover:text-black"
                      >
                        <LogOut className="h-3.5 w-3.5" strokeWidth={2} />
                        <span>Sign out</span>
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    {/* 30% Frosted White Guest Header */}
                    <div className="rounded-xl border border-white/80 bg-white/[0.92] p-3.5 text-black shadow-sm">
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-black text-white">
                          <User className="h-4 w-4" strokeWidth={2} />
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-black">
                            Guest Profile
                          </p>
                          <p className="mt-0.5 text-xs text-neutral-600">
                            Sign in or create an account to save your sites.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Auth Actions Inside Profile Menu */}
                    <div className="mt-2.5 space-y-2 p-1">
                      <Link
                        to="/login"
                        role="menuitem"
                        className="flex w-full items-center justify-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold text-black transition hover:bg-neutral-200"
                      >
                        <LogIn className="h-3.5 w-3.5" strokeWidth={2} />
                        <span>Sign in</span>
                      </Link>

                      <Link
                        to="/register"
                        role="menuitem"
                        className="flex w-full items-center justify-center gap-2 rounded-full border border-white/[0.16] bg-white/[0.06] px-4 py-2 text-xs font-semibold text-white transition hover:border-white/40 hover:bg-white/[0.12]"
                      >
                        <UserPlus className="h-3.5 w-3.5" strokeWidth={2} />
                        <span>Sign up</span>
                      </Link>
                    </div>
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}