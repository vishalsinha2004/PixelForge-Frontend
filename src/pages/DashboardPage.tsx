import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import {
  FolderOpen,
  Loader2,
  Plus,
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

  const handleCreate = async (e: React.FormEvent) => {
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

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-3xl font-bold text-white">Your Projects</h1>
            <p className="mt-1 text-sm text-slate-400">
              Create, import, and open your AI-generated websites.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setImportOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-indigo-500 hover:bg-slate-800 hover:text-white"
          >
            <Upload className="h-4 w-4 text-indigo-400" />
            Import ZIP
          </button>
        </div>

        <form
          onSubmit={handleCreate}
          className="mt-8 grid gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-4 sm:grid-cols-[1fr_1.5fr_auto]"
        >
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Project name (e.g. Portfolio Site)"
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
          />
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Short description (optional)"
            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={creating}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-60"
          >
            {creating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            New Project
          </button>
        </form>

        {loading ? (
          <div className="mt-16 flex justify-center">
            <Loader2 className="h-7 w-7 animate-spin text-indigo-400" />
          </div>
        ) : projects.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-dashed border-slate-800 p-12 text-center">
            <FolderOpen className="mx-auto h-10 w-10 text-slate-600" />
            <h2 className="mt-4 text-lg font-semibold text-white">
              No projects yet
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Create your first project above, generate one with AI, or import
              an existing ZIP archive.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <div
                key={project.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/60 p-5 transition hover:border-slate-700"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-lg font-semibold text-white">
                      {project.name}
                    </h2>
                    <span className="rounded-md bg-slate-800 px-2 py-0.5 text-xs font-medium text-slate-300">
                      v{project.version_count}
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm text-slate-400">
                    {project.description || 'No description'}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-slate-800 pt-4">
                  <span className="text-xs text-slate-500">
                    Updated{' '}
                    {formatDistanceToNow(new Date(project.updated_at), {
                      addSuffix: true,
                    })}
                  </span>
                  <div className="flex items-center gap-2">
                    <Link
                      to={`/editor/${project.id}`}
                      className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-indigo-600"
                    >
                      Open
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(project)}
                      aria-label={`Delete ${project.name}`}
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-red-500/10 hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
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