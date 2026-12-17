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

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="font-mono-code text-[11px] uppercase tracking-[0.16em] text-[var(--text-stone)]">
              Studio Workspace
            </span>
            <div className="mt-1.5 flex items-center gap-3">
              <h1 className="text-3xl font-semibold tracking-tight text-[var(--text-ivory)]">
                Your Projects
              </h1>
              {!loading && (
                <span className="font-mono-code rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-xs text-[var(--text-stone)]">
                  {projects.length}
                </span>
              )}
            </div>
            <p className="mt-1.5 text-sm text-[var(--text-stone)]">
              Create, import, and refine your HTML, CSS, and JavaScript sites.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setImportOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-[var(--text-ivory)] backdrop-blur-md transition hover:border-[var(--accent-clay)]/50 hover:bg-white/[0.08]"
          >
            <Upload className="h-4 w-4 text-[var(--accent-clay)]" />
            <span>Import ZIP</span>
          </button>
        </div>

        {/* Quick Create Strip */}
        <form
          onSubmit={handleCreate}
          className="glass-panel mt-8 grid gap-3 rounded-2xl p-4 sm:grid-cols-[1fr_1.5fr_auto]"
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
            className="btn-clay inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold shadow-sm"
          >
            {creating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            <span>New Project</span>
          </button>
        </form>

        {/* Search Filter */}
        {!loading && projects.length > 0 && (
          <div className="mt-6 flex items-center justify-between gap-4">
            <div className="relative w-full max-w-xs">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-stone)]/70" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter projects..."
                className="glass-input w-full rounded-xl py-2 pl-10 pr-3.5 text-sm"
              />
            </div>
            {searchQuery && (
              <span className="font-mono-code text-xs text-[var(--text-stone)]">
                {filteredProjects.length} matching
              </span>
            )}
          </div>
        )}

        {loading ? (
          <div className="mt-20 flex flex-col items-center justify-center gap-3 text-[var(--text-stone)]">
            <Loader2 className="h-6 w-6 animate-spin text-[var(--accent-clay)]" />
            <span className="text-xs tracking-wide">Loading workspace...</span>
          </div>
        ) : projects.length === 0 ? (
          <div className="glass-panel mt-10 rounded-2xl border-dashed p-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-[var(--text-stone)]">
              <FolderOpen className="h-6 w-6" strokeWidth={1.6} />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-[var(--text-ivory)]">
              No projects yet
            </h2>
            <p className="mx-auto mt-1.5 max-w-md text-sm text-[var(--text-stone)]">
              Create your first project above, generate one from a prompt or
              screenshot, or import an existing ZIP archive.
            </p>
            <Link
              to="/generate"
              className="btn-clay mt-6 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
            >
              <Plus className="h-4 w-4" />
              <span>Generate AI Site</span>
            </Link>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="glass-panel mt-8 rounded-2xl p-10 text-center">
            <p className="text-sm text-[var(--text-stone)]">
              No projects match "{searchQuery}".
            </p>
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
                className="glass-card group flex flex-col justify-between rounded-2xl p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="line-clamp-1 text-base font-semibold tracking-tight text-[var(--text-ivory)]">
                      {project.name}
                    </h2>
                    <span className="font-mono-code shrink-0 rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] font-medium text-[var(--text-stone)]">
                      v{project.version_count}
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-2 min-h-[2.5rem] text-sm leading-relaxed text-[var(--text-stone)]">
                    {project.description || 'No description provided'}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-white/[0.08] pt-4">
                  <span className="flex items-center gap-1.5 text-xs text-[var(--text-stone)]/80">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-sage)]/80" />
                    {formatDistanceToNow(new Date(project.updated_at), {
                      addSuffix: true,
                    })}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <Link
                      to={`/editor/${project.id}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-[var(--text-ivory)] transition hover:border-[var(--accent-clay)] hover:bg-[var(--accent-clay)] hover:text-white"
                    >
                      <span>Open</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(project)}
                      aria-label={`Delete ${project.name}`}
                      className="rounded-lg p-1.5 text-[var(--text-stone)] transition hover:bg-red-500/10 hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>

      <ImportZipModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImported={handleImported}
      />
    </div>
  );
}