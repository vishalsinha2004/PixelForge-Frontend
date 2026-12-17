import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  FolderOpen,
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
    <div className="min-h-screen text-[var(--text-ivory)]">
      <Navbar />

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 sm:py-10">
        {/* Section 1: Frosted Workspace Header & Primary Actions */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden rounded-3xl border border-white/[0.1] bg-white/[0.035] p-6 shadow-[0_16px_48px_rgba(0,0,0,0.32),inset_0_1px_0_rgba(242,238,231,0.08)] backdrop-blur-2xl sm:p-8"
        >
          <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-[var(--accent-clay)]/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-1/3 h-48 w-48 rounded-full bg-[var(--accent-sage)]/10 blur-3xl" />

          <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-white/[0.04] px-3 py-1 backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-sage)]" />
                <span className="font-mono-code text-[10px] uppercase tracking-[0.16em] text-[var(--text-stone)]">
                  Dashboard · Studio Workspace
                </span>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-3">
                <h1 className="text-3xl font-semibold tracking-tight text-[var(--text-ivory)] sm:text-4xl">
                  Your Projects
                </h1>
                {!loading && (
                  <span className="font-mono-code rounded-full border border-white/[0.1] bg-white/[0.05] px-3 py-0.5 text-xs text-[var(--text-stone)] backdrop-blur-md">
                    {projects.length}{' '}
                    {projects.length === 1 ? 'project' : 'projects'}
                  </span>
                )}
              </div>

              <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--text-stone)]">
                Generate a full website with AI, import an existing ZIP archive,
                or spin up a blank workspace to code from scratch.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/generate"
                className="btn-clay inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold shadow-md"
              >
                <Wand2 className="h-4 w-4" strokeWidth={1.9} />
                <span>Generate AI Site</span>
              </Link>

              <button
                type="button"
                onClick={() => setImportOpen(true)}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.05] px-4 py-2.5 text-sm font-medium text-[var(--text-ivory)] backdrop-blur-xl transition hover:border-[var(--accent-clay)]/50 hover:bg-white/[0.09]"
              >
                <Upload className="h-4 w-4 text-[var(--accent-clay)]" />
                <span>Import ZIP</span>
              </button>
            </div>
          </div>
        </motion.section>

        {/* Section 2: Quick Blank Project Creator */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.34, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-2xl border border-white/[0.09] bg-white/[0.03] p-5 shadow-[0_12px_36px_rgba(0,0,0,0.26),inset_0_1px_0_rgba(242,238,231,0.06)] backdrop-blur-xl"
        >
          <div className="mb-3.5 flex items-center justify-between gap-2">
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text-stone)]">
              Quick Blank Project
            </h2>
            <span className="font-mono-code text-[11px] text-[var(--text-stone)]/70">
              HTML · CSS · JS
            </span>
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
              className="glass-input rounded-xl px-3.5 py-2.5 text-sm"
            />
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short description (optional)"
              className="glass-input rounded-xl px-3.5 py-2.5 text-sm"
            />
            <button
              type="submit"
              disabled={creating}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.07] px-5 py-2.5 text-sm font-semibold text-[var(--text-ivory)] backdrop-blur-md transition hover:border-[var(--accent-clay)] hover:bg-[var(--accent-clay)] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              {creating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              <span>New Project</span>
            </button>
          </form>
        </motion.section>

        {/* Section 3: Project Library Container */}
        <section className="rounded-3xl border border-white/[0.09] bg-white/[0.025] p-5 shadow-[0_14px_42px_rgba(0,0,0,0.28),inset_0_1px_0_rgba(242,238,231,0.06)] backdrop-blur-xl sm:p-6">
          {/* Library Toolbar */}
          <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-base font-semibold tracking-tight text-[var(--text-ivory)]">
                Project Library
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-stone)]">
                {loading
                  ? 'Syncing your saved workspaces...'
                  : searchQuery
                    ? `Showing ${filteredProjects.length} of ${projects.length} projects`
                    : 'Open any project to edit code, preview live, or manage versions.'}
              </p>
            </div>

            {!loading && projects.length > 0 && (
              <div className="relative w-full sm:max-w-xs">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-stone)]/70" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search projects..."
                  className="glass-input w-full rounded-xl py-2 pl-10 pr-9 text-sm"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[var(--text-stone)] transition hover:bg-white/[0.08] hover:text-[var(--text-ivory)]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Library Content */}
          {loading ? (
            <div className="flex flex-col items-center justify-center gap-3 py-20 text-[var(--text-stone)]">
              <Loader2 className="h-6 w-6 animate-spin text-[var(--accent-clay)]" />
              <span className="font-mono-code text-xs tracking-wide">
                Loading workspace...
              </span>
            </div>
          ) : projects.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-white/[0.12] bg-white/[0.02] p-12 text-center backdrop-blur-md">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.05] text-[var(--text-stone)]">
                <FolderOpen className="h-6 w-6" strokeWidth={1.6} />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-[var(--text-ivory)]">
                No projects yet
              </h3>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-[var(--text-stone)]">
                Generate your first website with AI, import a ZIP archive, or
                create a blank project above.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <Link
                  to="/generate"
                  className="btn-clay inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
                >
                  <Wand2 className="h-4 w-4" />
                  <span>Generate AI Site</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setImportOpen(true)}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-[var(--text-ivory)] transition hover:border-white/20 hover:bg-white/[0.08]"
                >
                  <Upload className="h-4 w-4 text-[var(--accent-clay)]" />
                  <span>Import ZIP</span>
                </button>
              </div>
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-10 text-center">
              <p className="text-sm text-[var(--text-stone)]">
                No projects match "{searchQuery}".
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="mt-3 text-xs font-medium text-[var(--accent-clay)] transition hover:text-[var(--accent-clay-hover)]"
              >
                Clear search filter
              </button>
            </div>
          ) : (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProjects.map((project, index) => (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.3,
                    delay: Math.min(index * 0.04, 0.24),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="group relative flex flex-col justify-between rounded-2xl border border-white/[0.09] bg-white/[0.04] p-5 shadow-[0_8px_28px_rgba(0,0,0,0.22),inset_0_1px_0_rgba(242,238,231,0.07)] backdrop-blur-xl transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--accent-clay)]/45 hover:bg-white/[0.065]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="line-clamp-1 text-base font-semibold tracking-tight text-[var(--text-ivory)]">
                        {project.name}
                      </h3>
                      <span className="font-mono-code shrink-0 rounded-md border border-white/10 bg-black/25 px-2 py-0.5 text-[11px] font-medium text-[var(--text-stone)]">
                        v{project.version_count}
                      </span>
                    </div>

                    <p className="mt-2 line-clamp-2 min-h-[2.5rem] text-sm leading-relaxed text-[var(--text-stone)]">
                      {project.description || 'No description provided'}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-white/[0.08] pt-4">
                    <span className="flex items-center gap-1.5 text-xs text-[var(--text-stone)]/85">
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-sage)]/85" />
                      {formatDistanceToNow(new Date(project.updated_at), {
                        addSuffix: true,
                      })}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <Link
                        to={`/editor/${project.id}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-[var(--text-ivory)] transition hover:border-[var(--accent-clay)] hover:bg-[var(--accent-clay)] hover:text-white"
                      >
                        <span>Open</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(project)}
                        aria-label={`Delete ${project.name}`}
                        className="rounded-lg p-1.5 text-[var(--text-stone)] transition hover:bg-red-500/15 hover:text-red-400"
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
      </main>

      <ImportZipModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImported={handleImported}
      />
    </div>
  );
}