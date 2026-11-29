import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Code2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Navbar } from '../components/layout/Navbar';
import { LivePreview } from '../components/preview/LivePreview';
import { projectsApi } from '../services/projects';
import type { Project } from '../types/project';

type ActiveFile = 'html' | 'css' | 'js';

export function EditorPage() {
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeFile, setActiveFile] = useState<ActiveFile>('html');

  useEffect(() => {
    if (!id) return;
    let active = true;

    projectsApi
      .get(id)
      .then((data) => {
        if (active) setProject(data);
      })
      .catch(() => {
        if (active) toast.error('Failed to load project.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const latest = project?.latest_version;
  const activeCode =
    activeFile === 'html'
      ? (latest?.html_content ?? '')
      : activeFile === 'css'
        ? (latest?.css_content ?? '')
        : (latest?.js_content ?? '');

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100">
      <Navbar />
      <main className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col px-4 py-6 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              Dashboard
            </Link>
            {project && (
              <div>
                <h1 className="text-lg font-bold text-white">{project.name}</h1>
                <p className="text-xs text-slate-400">
                  Version v{latest?.version_number ?? 0}
                </p>
              </div>
            )}
          </div>
        </div>

        {loading ? (
          <div className="mt-20 flex justify-center">
            <Loader2 className="h-7 w-7 animate-spin text-indigo-400" />
          </div>
        ) : !project || !latest ? (
          <p className="mt-8 text-slate-400">Project not found.</p>
        ) : (
          <div className="mt-5 grid flex-1 gap-4 lg:grid-cols-2">
            <div className="flex flex-col overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
              <div className="flex items-center gap-1 border-b border-slate-800 bg-slate-950/70 px-3 py-2">
                <Code2 className="mr-1 h-4 w-4 text-indigo-400" />
                {(
                  [
                    ['html', 'index.html'],
                    ['css', 'styles.css'],
                    ['js', 'script.js'],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveFile(key)}
                    className={`rounded-md px-3 py-1 text-xs font-medium transition ${
                      activeFile === key
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <pre className="max-h-[600px] flex-1 overflow-auto p-4 font-mono text-xs leading-relaxed text-slate-300">
                {activeCode}
              </pre>
            </div>

            <LivePreview
              html={latest.html_content}
              css={latest.css_content}
              js={latest.js_content}
              title={project.name}
            />
          </div>
        )}
      </main>
    </div>
  );
}