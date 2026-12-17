import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Check, Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '../services/supabase';
import { Navbar } from '../components/layout/Navbar';

export function RegisterPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const isPasswordLongEnough = password.length >= 6;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isPasswordLongEnough) {
      toast.error('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
    });
    setSubmitting(false);

    if (error) {
      toast.error(error.message);
      return;
    }

    if (data.session) {
      toast.success('Account created!');
      navigate('/dashboard');
    } else {
      toast.success('Check your email to confirm your account.');
      navigate('/login');
    }
  };

  return (
    <div className="min-h-screen text-[var(--text-ivory)]">
      <Navbar />

      <main className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-md items-center px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="glass-panel w-full rounded-2xl p-7 sm:p-9"
        >
          <div className="mb-7">
            <span className="font-mono-code text-[11px] uppercase tracking-[0.16em] text-[var(--text-stone)]">
              New Studio Account
            </span>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--text-ivory)]">
              Create your account
            </h1>
            <p className="mt-1.5 text-sm text-[var(--text-stone)]">
              Start crafting and iterating websites in PixelForge.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="register-email"
                className="mb-1.5 block text-xs font-medium tracking-wide text-[var(--text-stone)]"
              >
                Email address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-stone)]/70" />
                <input
                  id="register-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="glass-input w-full rounded-xl py-2.5 pl-10 pr-3.5 text-sm"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="register-password"
                className="mb-1.5 block text-xs font-medium tracking-wide text-[var(--text-stone)]"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-stone)]/70" />
                <input
                  id="register-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="glass-input w-full rounded-xl py-2.5 pl-10 pr-10 text-sm"
                  placeholder="Minimum 6 characters"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-stone)] transition hover:text-[var(--text-ivory)]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>

              <div className="mt-2 flex items-center gap-1.5 text-xs">
                <span
                  className={`flex h-4 w-4 items-center justify-center rounded-full border transition-colors ${
                    isPasswordLongEnough
                      ? 'border-[var(--accent-sage)] bg-[var(--accent-sage)]/20 text-[var(--accent-sage)]'
                      : 'border-white/15 text-transparent'
                  }`}
                >
                  <Check className="h-2.5 w-2.5" strokeWidth={2.5} />
                </span>
                <span
                  className={
                    isPasswordLongEnough
                      ? 'text-[var(--accent-sage)]'
                      : 'text-[var(--text-stone)]'
                  }
                >
                  At least 6 characters
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-clay mt-2 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold shadow-sm"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Creating account...</span>
                </>
              ) : (
                <>
                  <span>Create account</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-7 border-t border-white/[0.08] pt-5 text-center text-sm text-[var(--text-stone)]">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-medium text-[var(--accent-clay)] transition hover:text-[var(--accent-clay-hover)]"
            >
              Sign in
            </Link>
          </div>
        </motion.div>
      </main>
    </div>
  );
}