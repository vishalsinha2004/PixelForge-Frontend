import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  FolderOpen,
  LayoutDashboard,
  Loader2,
  Plus,
  Search,
  Trash2,
  Upload,
  Wand2,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { ImportZipModal } from '../components/dashboard/ImportZipModal';
import { Navbar } from '../components/layout/Navbar';
import { projectsApi } from '../services/projects';
import type { Project } from '../types/project';

export function DashboardPage() {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  useEffect(() => {
    let active = true;

    projectsApi
      .list()
      .then((data) => {
        if (active) setProjects(data);
      })
      .catch(() => {
        if (active) {
          toast.error(
            'Failed to load projects. Check that the backend is running.'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    try {
      setCreating(true);
      const created = await projectsApi.create({
        name: name.trim(),
        description: description.trim(),
      });
      setProjects((prev) => [created, ...prev]);
      setName('');
      setDescription('');
      toast.success(`Created "${created.name}"`);
    } catch {
      toast.error('Could not create project.');
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (project: Project) => {
    if (!window.confirm(`Delete "${project.name}"? This cannot be undone.`)) {
      return;
    }

    try {
      await projectsApi.remove(project.id);
      setProjects((prev) => prev.filter((item) => item.id !== project.id));
      toast.success(`Deleted "${project.name}"`);
    } catch {
      toast.error('Could not delete project.');
    }
  };

  const handleImported = (project: Project) => {
    setProjects((prev) => [project, ...prev]);
    setImportOpen(false);
    navigate(`/editor/${project.id}`);
  };

  const filteredProjects = projects.filter((project) => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return true;
    return (
      project.name.toLowerCase().includes(query) ||
      (project.description || '').toLowerCase().includes(query)
    );
  });

  return (
    <div className="relative min-h-screen overflow-x-clip bg-black text-[#e7e9ea]">
      {/* Monochrome ambient light wash for visible frosted-glass refraction */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div className="absolute -left-24 -top-24 h-[460px] w-[460px] rounded-full bg-white/[0.11] blur-[130px]" />
        <div className="absolute right-[-5rem] top-1/4 h-[400px] w-[400px] rounded-full bg-white/[0.08] blur-[140px]" />
        <div className="absolute bottom-[-8rem] left-1/3 h-[380px] w-[380px] rounded-full bg-neutral-200/[0.07] blur-[130px]" />
      </div>

      <Navbar />

      <main className="relative z-10 mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 sm:py-10">
        {/* Section 1 (Anchored Header — Identical Layout & Switcher to GeneratePage) */}
        <section className="relative overflow-hidden rounded-3xl border border-white/80 bg-white/[0.88] px-6 py-5 text-black shadow-[0_20px_56px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,1)] backdrop-blur-2xl sm:px-8 sm:py-6">
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-black/[0.06] blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-1/3 h-48 w-48 rounded-full bg-white blur-3xl" />

          <div className="relative flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div className="flex items-start gap-4">
              <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-black text-white shadow-md">
                <LayoutDashboard className="h-5 w-5" strokeWidth={1.8} />
              </span>
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-black/[0.12] bg-black/[0.05] px-3 py-0.5 backdrop-blur-md">
                  <span className="h-1.5 w-1.5 rounded-full bg-black" />
                  <span className="font-mono-code text-[10px] font-medium uppercase tracking-[0.16em] text-neutral-700">
                    Dashboard · Studio Workspace
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <h1 className="text-2xl font-bold tracking-tight text-black sm:text-3xl">
                    Your Projects
                  </h1>
                  {!loading && (
                    <span className="font-mono-code rounded-full bg-black px-2.5 py-0.5 text-xs font-medium text-white">
                      {projects.length}{' '}
                      {projects.length === 1 ? 'project' : 'projects'}
                    </span>
                  )}
                </div>

                <p className="mt-1 text-sm text-neutral-600">
                  Manage your saved workspaces, import a ZIP archive, or create
                  a blank project.
                </p>
              </div>
            </div>

            {/* Unified Page Switcher (Exact Position & Size Across Both Pages) */}
            <div className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-black/15 bg-black/[0.06] p-1.5 backdrop-blur-xl">
              <span
                aria-current="page"
                className="relative inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-white"
              >
                <motion.span
                  layoutId="workspace-nav-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-full bg-black shadow-[0_8px_20px_rgba(0,0,0,0.25)]"
                />
                <LayoutDashboard
                  className="relative z-10 h-4 w-4"
                  strokeWidth={1.8}
                />
                <span className="relative z-10">Dashboard</span>
              </span>

              <Link
                to="/generate"
                className="relative inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-neutral-700 transition hover:bg-white/80 hover:text-black"
              >
                <Wand2 className="h-4 w-4" strokeWidth={1.9} />
                <span>Generate AI Site</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Smoothly Animated Workspace Body */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-6"
        >
          {/* Section 2 (70% Black Glass): Quick Blank Project Creator + Import ZIP */}
          <section className="rounded-2xl border border-white/[0.14] bg-black/60 p-5 shadow-[0_12px_36px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-2xl">
            <div className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-neutral-300">
                  Quick Blank Project
                </h2>
                <span className="font-mono-code rounded-full border border-white/[0.14] bg-white/[0.07] px-2.5 py-0.5 text-[10px] text-neutral-300">
                  HTML · CSS · JS
                </span>
              </div>

              <button
                type="button"
                onClick={() => setImportOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/[0.07] px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md transition hover:border-white hover:bg-white hover:text-black"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>Import ZIP</span>
              </button>
            </div>

            <form
              onSubmit={handleCreate}
              className="grid gap-3 sm:grid-cols-[1fr_1.5fr_auto]"
            >
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Project name (e.g. Portfolio Site)"
                className="rounded-xl border border-white/[0.14] bg-white/[0.06] px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-400 backdrop-blur-md transition focus:border-white/70 focus:bg-white/[0.1] focus:outline-none focus:ring-2 focus:ring-white/20"
              />
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short description (optional)"
                className="rounded-xl border border-white/[0.14] bg-white/[0.06] px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-400 backdrop-blur-md transition focus:border-white/70 focus:bg-white/[0.1] focus:outline-none focus:ring-2 focus:ring-white/20"
              />
              <button
                type="submit"
                disabled={creating}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black shadow-[0_6px_20px_rgba(255,255,255,0.12)] transition hover:bg-neutral-200 active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-45"
              >
                {creating ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
                <span>New Project</span>
              </button>
            </form>
          </section>

          {/* Section 3 (70% Black Glass + Crisp White Accents): Project Library */}
          <section className="rounded-3xl border border-white/[0.14] bg-black/55 p-5 shadow-[0_14px_42px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.1)] backdrop-blur-2xl sm:p-6">
            {/* Library Toolbar */}
            <div className="flex flex-col justify-between gap-4 border-b border-white/[0.12] pb-5 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-base font-bold tracking-tight text-white">
                  Project Library
                </h2>
                <p className="mt-0.5 text-xs text-neutral-400">
                  {loading
                    ? 'Syncing your saved workspaces...'
                    : searchQuery
                      ? `Showing ${filteredProjects.length} of ${projects.length} projects`
                      : 'Open any project to edit code, preview live, or manage versions.'}
                </p>
              </div>

              {!loading && projects.length > 0 && (
                <div className="relative w-full sm:max-w-xs">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search projects..."
                    className="w-full rounded-full border border-white/80 bg-white/[0.92] py-2 pl-10 pr-9 text-sm font-medium text-black placeholder:text-neutral-500 shadow-sm backdrop-blur-md transition focus:bg-white focus:outline-none focus:ring-2 focus:ring-white/40"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-neutral-600 transition hover:bg-black/10 hover:text-black"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Library Content */}
            {loading ? (
              <div className="flex flex-col items-center justify-center gap-3 py-20 text-neutral-300">
                <Loader2 className="h-6 w-6 animate-spin text-white" />
                <span className="font-mono-code text-xs tracking-wide">
                  Loading workspace...
                </span>
              </div>
            ) : projects.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-white/25 bg-white/[0.04] p-12 text-center backdrop-blur-md">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-black shadow-md">
                  <FolderOpen className="h-6 w-6" strokeWidth={1.7} />
                </div>
                <h3 className="mt-4 text-lg font-bold text-white">
                  No projects yet
                </h3>
                <p className="mx-auto mt-1.5 max-w-md text-sm text-neutral-400">
                  Generate your first website with AI, import a ZIP archive, or
                  create a blank project above.
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <Link
                    to="/generate"
                    className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-neutral-200"
                  >
                    <Wand2 className="h-4 w-4" />
                    <span>Generate AI Site</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => setImportOpen(true)}
                    className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/[0.06] px-4 py-2.5 text-sm font-medium text-white transition hover:border-white/50 hover:bg-white/[0.12]"
                  >
                    <Upload className="h-4 w-4 text-white" />
                    <span>Import ZIP</span>
                  </button>
                </div>
              </div>
            ) : filteredProjects.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-white/[0.12] bg-white/[0.04] p-10 text-center">
                <p className="text-sm text-neutral-400">
                  No projects match "{searchQuery}".
                </p>
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="mt-3 text-xs font-semibold text-white underline underline-offset-4 transition hover:text-neutral-300"
                >
                  Clear search filter
                </button>
              </div>
            ) : (
              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredProjects.map((project, index) => (
                  <motion.div
                    key={project.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.26,
                      delay: Math.min(index * 0.035, 0.2),
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.14] bg-white/[0.045] p-5 shadow-[0_10px_30px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl transition-all duration-200 hover:-translate-y-0.5 hover:border-white/40 hover:bg-white/[0.08]"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="line-clamp-1 text-base font-bold tracking-tight text-white">
                          {project.name}
                        </h3>
                        <span className="font-mono-code shrink-0 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-black">
                          v{project.version_count}
                        </span>
                      </div>

                      <p className="mt-2 line-clamp-2 min-h-[2.5rem] text-sm leading-relaxed text-neutral-400">
                        {project.description || 'No description provided'}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-white/[0.12] pt-4">
                      <span className="flex items-center gap-1.5 text-xs text-neutral-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-white" />
                        {formatDistanceToNow(new Date(project.updated_at), {
                          addSuffix: true,
                        })}
                      </span>

                      <div className="flex items-center gap-1.5">
                        <Link
                          to={`/editor/${project.id}`}
                          className="inline-flex items-center gap-1 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-black transition hover:bg-neutral-200"
                        >
                          <span>Open</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(project)}
                          aria-label={`Delete ${project.name}`}
                          className="rounded-full border border-white/[0.12] bg-black/40 p-1.5 text-neutral-400 transition hover:border-white/40 hover:bg-white/[0.12] hover:text-white"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </section>
        </motion.div>
      </main>

      <ImportZipModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImported={handleImported}
      />
    </div>
  );
}