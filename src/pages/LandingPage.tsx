import { Link } from 'react-router-dom';
import { ArrowRight, Code2, Image, Layers } from 'lucide-react';
import { Navbar } from '../components/layout/Navbar';

export function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-3xl text-center">
          <p className="inline-flex items-center rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
            HTML5 · CSS3 · Vanilla JavaScript
          </p>
          <h1 className="mt-6 text-4xl font-bold tracking-tight text-white sm:text-6xl">
            Turn screenshots and prompts into real, editable websites.
          </h1>
          <p className="mt-6 text-lg text-slate-400">
            Generate clean, framework-free source code with Gemini AI, inspect
            every line in Monaco, preview safely across viewports, and export as
            a production-ready ZIP.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500"
            >
              Start building
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/login"
              className="rounded-lg border border-slate-700 bg-slate-900 px-6 py-3 text-sm font-semibold text-slate-200 transition hover:bg-slate-800"
            >
              Sign in
            </Link>
          </div>
        </div>

        <section className="mt-24 grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
            <Image className="h-6 w-6 text-indigo-400" />
            <h2 className="mt-4 text-lg font-semibold text-white">
              Screenshot to Code
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Upload any UI screenshot and convert layout, typography, and color
              systems into clean HTML, CSS, and JS.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
            <Code2 className="h-6 w-6 text-indigo-400" />
            <h2 className="mt-4 text-lg font-semibold text-white">
              Targeted AI Editing
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Edit manually in Monaco or request surgical AI patches without
              regenerating your entire site.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6">
            <Layers className="h-6 w-6 text-indigo-400" />
            <h2 className="mt-4 text-lg font-semibold text-white">
              Version History & Export
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Every save creates a restorable snapshot. Export your full project
              as a structured ZIP archive anytime.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}