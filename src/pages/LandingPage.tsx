import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Code2, Image, Layers } from 'lucide-react';
import { Navbar } from '../components/layout/Navbar';

const FEATURES = [
  {
    step: '01',
    icon: Image,
    title: 'Screenshot to Code',
    description:
      'Upload any UI screenshot and convert layout, typography, and color systems into clean HTML, CSS, and JS.',
  },
  {
    step: '02',
    icon: Code2,
    title: 'Targeted AI Editing',
    description:
      'Edit manually in Monaco or request surgical AI patches without regenerating your entire site.',
  },
  {
    step: '03',
    icon: Layers,
    title: 'Version History & Export',
    description:
      'Every save creates a restorable snapshot. Export your full project as a structured ZIP archive anytime.',
  },
];

export function LandingPage() {
  return (
    <div className="min-h-screen text-[var(--text-ivory)]">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-3xl text-center"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-[var(--text-stone)] backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-sage)]" />
            <span className="font-mono-code tracking-wide text-[var(--text-ivory)]/90">
              HTML5 · CSS3 · Vanilla JavaScript
            </span>
          </div>

          <h1 className="mt-7 text-4xl font-semibold tracking-tight text-[var(--text-ivory)] sm:text-6xl sm:leading-[1.08]">
            Turn screenshots and prompts into real, editable websites.
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[var(--text-stone)] sm:text-lg">
            Generate clean, framework-free source code with Gemini AI, inspect
            every line in Monaco, preview safely across viewports, and export as
            a production-ready ZIP.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              to="/register"
              className="btn-clay inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold shadow-sm"
            >
              <span>Start building</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center rounded-xl border border-white/[0.1] bg-white/[0.04] px-6 py-3 text-sm font-medium text-[var(--text-ivory)] backdrop-blur-md transition hover:border-white/20 hover:bg-white/[0.08]"
            >
              Sign in
            </Link>
          </div>
        </motion.div>

        <section className="mt-24 grid gap-5 md:grid-cols-3">
          {FEATURES.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.step}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.4,
                  delay: 0.12 + index * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="glass-card rounded-2xl p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-[var(--accent-clay)]">
                    <Icon className="h-5 w-5" strokeWidth={1.7} />
                  </span>
                  <span className="font-mono-code text-xs text-[var(--text-stone)]/60">
                    {feature.step}
                  </span>
                </div>

                <h2 className="mt-5 text-base font-semibold tracking-tight text-[var(--text-ivory)]">
                  {feature.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-stone)]">
                  {feature.description}
                </p>
              </motion.div>
            );
          })}
        </section>
      </main>
    </div>
  );
}