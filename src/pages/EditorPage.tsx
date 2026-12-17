import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { ArrowLeft, Download, History, Loader2, Save } from 'lucide-react';
import { toast } from 'sonner';
import { AIEditPanel } from '../components/editor/AIEditPanel';
import {
  CodeEditor,
  type EditorFileKey,
} from '../components/editor/CodeEditor';
import { VersionHistoryModal } from '../components/editor/VersionHistoryModal';
import { Navbar } from '../components/layout/Navbar';
import { LivePreview } from '../components/preview/LivePreview';
import { projectsApi } from '../services/projects';
import type {
  AIEditResponse,
  Project,
  ProjectVersion,
} from '../types/project';

export function EditorPage() {
  const { id } = useParams<{ id: string }>();

  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeFile, setActiveFile] = useState<EditorFileKey>('html');

  // Working code state
  const [html, setHtml] = useState('');
  const [css, setCss] = useState('');
  const [js, setJs] = useState('');
  const [isDirty, setIsDirty] = useState(false);

  // Debounced code for smooth iframe updates
  const [previewCode, setPreviewCode] = useState({ html: '', css: '', js: '' });

  // Actions state
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [aiSubmitting, setAiSubmitting] = useState(false);
  const [pendingPatch, setPendingPatch] = useState<AIEditResponse | null>(null);
  const [lastInstruction, setLastInstruction] = useState('');

  // Version history modal state
  const [historyOpen, setHistoryOpen] = useState(false);
  const [versions, setVersions] = useState<ProjectVersion[]>([]);
  const [loadingVersions, setLoadingVersions] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let active = true;

    projectsApi
      .get(id)
      .then((data) => {
        if (!active) return;
        setProject(data);
        const latest = data.latest_version;
        const initHtml = latest?.html_content ?? '';
        const initCss = latest?.css_content ?? '';
        const initJs = latest?.js_content ?? '';
        setHtml(initHtml);
        setCss(initCss);
        setJs(initJs);
        setPreviewCode({ html: initHtml, css: initCss, js: initJs });
        setIsDirty(false);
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

  // Debounce live preview updates (or immediately show pending AI patch)
  useEffect(() => {
    const targetHtml = pendingPatch ? pendingPatch.html_content : html;
    const targetCss = pendingPatch ? pendingPatch.css_content : css;
    const targetJs = pendingPatch ? pendingPatch.js_content : js;

    const timer = window.setTimeout(() => {
      setPreviewCode({ html: targetHtml, css: targetCss, js: targetJs });
    }, 350);

    return () => window.clearTimeout(timer);
  }, [html, css, js, pendingPatch]);

  const handleCodeChange = (file: EditorFileKey, value: string) => {
    if (file === 'html') setHtml(value);
    else if (file === 'css') setCss(value);
    else setJs(value);
    setIsDirty(true);
  };

  const handleSaveVersion = useCallback(
    async (
      overrideCode?: { html: string; css: string; js: string },
      promptLabel = 'Manual save'
    ) => {
      if (!project || saving) return;

      const payloadHtml = overrideCode ? overrideCode.html : html;
      const payloadCss = overrideCode ? overrideCode.css : css;
      const payloadJs = overrideCode ? overrideCode.js : js;

      setSaving(true);
      try {
        const saved = await projectsApi.saveVersion(project.id, {
          html_content: payloadHtml,
          css_content: payloadCss,
          js_content: payloadJs,
          prompt_used: promptLabel,
        });

        setProject((prev) =>
          prev
            ? {
                ...prev,
                version_count: prev.version_count + 1,
                latest_version: saved,
              }
            : prev
        );
        setHtml(saved.html_content);
        setCss(saved.css_content);
        setJs(saved.js_content);
        setIsDirty(false);
        toast.success(`Saved version v${saved.version_number}`);
      } catch {
        toast.error('Failed to save version.');
      } finally {
        setSaving(false);
      }
    },
    [project, saving, html, css, js]
  );

  // Ctrl+S / Cmd+S shortcut to save version
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (!pendingPatch && isDirty) {
          void handleSaveVersion();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSaveVersion, isDirty, pendingPatch]);

  const handleSubmitAIEdit = async (instruction: string) => {
    if (!project) return;
    setAiSubmitting(true);
    setLastInstruction(instruction);

    try {
      const patch = await projectsApi.aiEdit(project.id, {
        instruction,
        html_content: html,
        css_content: css,
        js_content: js,
        auto_save: false,
      });

      if (patch.modified_files.length === 0) {
        toast.info('AI did not detect any required code changes.');
        return;
      }

      setPendingPatch(patch);
      toast.success(
        `AI proposed changes to ${patch.modified_files.join(', ')}. Review diff and preview.`
      );
    } catch (error) {
      let message = 'AI edit failed. Your current code was not modified.';
      if (axios.isAxiosError(error)) {
        const detail = error.response?.data?.detail;
        if (typeof detail === 'string') message = detail;
      }
      toast.error(message);
    } finally {
      setAiSubmitting(false);
    }
  };

  const handleAcceptAndSavePatch = async () => {
    if (!pendingPatch) return;
    await handleSaveVersion(
      {
        html: pendingPatch.html_content,
        css: pendingPatch.css_content,
        js: pendingPatch.js_content,
      },
      `AI Edit: ${lastInstruction}`
    );
    setPendingPatch(null);
  };

  const handleApplyPatchWithoutSaving = () => {
    if (!pendingPatch) return;
    setHtml(pendingPatch.html_content);
    setCss(pendingPatch.css_content);
    setJs(pendingPatch.js_content);
    setIsDirty(true);
    setPendingPatch(null);
    toast.success('Applied patch to editor (unsaved).');
  };

  const handleDiscardPatch = () => {
    setPendingPatch(null);
    toast.info('Discarded AI patch.');
  };

  const handleOpenHistory = async () => {
    if (!project) return;
    setHistoryOpen(true);
    setLoadingVersions(true);
    try {
      const list = await projectsApi.listVersions(project.id);
      setVersions(list);
    } catch {
      toast.error('Failed to load version history.');
    } finally {
      setLoadingVersions(false);
    }
  };

  const handleRestoreVersion = async (version: ProjectVersion) => {
    if (!project) return;
    setRestoringId(version.id);
    try {
      const restored = await projectsApi.restoreVersion(project.id, version.id);
      setProject((prev) =>
        prev
          ? {
              ...prev,
              version_count: prev.version_count + 1,
              latest_version: restored,
            }
          : prev
      );
      setHtml(restored.html_content);
      setCss(restored.css_content);
      setJs(restored.js_content);
      setIsDirty(false);
      setPendingPatch(null);
      setHistoryOpen(false);
      toast.success(
        `Restored v${version.version_number} as new version v${restored.version_number}`
      );
    } catch {
      toast.error('Failed to restore version.');
    } finally {
      setRestoringId(null);
    }
  };

  const handleExportZip = async () => {
    if (!project || exporting) return;
    if (isDirty) {
      toast.info(
        'Exporting your latest saved version. Save first to include unsaved edits.'
      );
    }

    setExporting(true);
    try {
      const { blob, filename } = await projectsApi.exportZip(
        project.id,
        project.name
      );
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      toast.success(`Exported ${filename}`);
    } catch {
      toast.error('Failed to export project ZIP.');
    } finally {
      setExporting(false);
    }
  };

  const displayedHtml = pendingPatch ? pendingPatch.html_content : html;
  const displayedCss = pendingPatch ? pendingPatch.css_content : css;
  const displayedJs = pendingPatch ? pendingPatch.js_content : js;

  return (
    <div className="flex min-h-screen flex-col text-[var(--text-ivory)]">
      <Navbar />

      <main className="mx-auto flex w-full max-w-[1680px] flex-1 flex-col px-4 py-4 sm:px-6">
        {/* Frosted Editor Toolbar */}
        <div className="glass-panel flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1.5 text-xs font-medium text-[var(--text-stone)] transition hover:border-white/20 hover:bg-white/[0.07] hover:text-[var(--text-ivory)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Dashboard</span>
            </Link>

            {project && (
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-sm font-semibold tracking-tight text-[var(--text-ivory)] sm:text-base">
                  {project.name}
                </h1>
                <span className="font-mono-code rounded-md border border-white/10 bg-white/[0.05] px-2 py-0.5 text-[11px] font-medium text-[var(--text-stone)]">
                  v{project.latest_version?.version_number ?? 0}
                </span>

                {pendingPatch ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-clay)]/40 bg-[var(--accent-clay)]/15 px-2.5 py-0.5 text-[11px] font-medium text-[var(--accent-clay-hover)]">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--accent-clay)]" />
                    Reviewing AI Patch
                  </span>
                ) : isDirty ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/25 bg-amber-400/10 px-2.5 py-0.5 text-[11px] font-medium text-amber-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                    Unsaved
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-sage)]/30 bg-[var(--accent-sage)]/10 px-2.5 py-0.5 text-[11px] font-medium text-[var(--accent-sage)]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-sage)]" />
                    Saved
                  </span>
                )}
              </div>
            )}
          </div>

          {project && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={exporting}
                onClick={() => void handleExportZip()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-[var(--text-ivory)] transition hover:border-white/20 hover:bg-white/[0.08] disabled:opacity-50"
              >
                {exporting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Download className="h-3.5 w-3.5 text-[var(--text-stone)]" />
                )}
                <span>Export ZIP</span>
              </button>

              <button
                type="button"
                onClick={() => void handleOpenHistory()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-[var(--text-ivory)] transition hover:border-white/20 hover:bg-white/[0.08]"
              >
                <History className="h-3.5 w-3.5 text-[var(--text-stone)]" />
                <span>History</span>
              </button>

              <button
                type="button"
                disabled={saving || Boolean(pendingPatch) || !isDirty}
                onClick={() => void handleSaveVersion()}
                className="btn-clay inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold shadow-sm"
              >
                {saving ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Save className="h-3.5 w-3.5" />
                )}
                <span>Save Version</span>
                <kbd className="font-mono-code hidden rounded bg-black/20 px-1.5 py-0.5 text-[10px] font-normal text-white/80 sm:inline">
                  Ctrl+S
                </kbd>
              </button>
            </div>
          )}
        </div>

        {loading ? (
          <div className="mt-24 flex flex-col items-center justify-center gap-3 text-[var(--text-stone)]">
            <Loader2 className="h-6 w-6 animate-spin text-[var(--accent-clay)]" />
            <span className="text-xs tracking-wide">Loading editor...</span>
          </div>
        ) : !project ? (
          <div className="glass-panel mt-10 rounded-2xl p-10 text-center">
            <p className="text-sm text-[var(--text-stone)]">Project not found.</p>
            <Link
              to="/dashboard"
              className="btn-clay mt-4 inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold"
            >
              Return to Dashboard
            </Link>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="mt-4 grid flex-1 gap-4 lg:grid-cols-2"
          >
            {/* Left Column: Monaco Editor + AI Targeted Edit Panel */}
            <div className="flex min-h-[640px] flex-col gap-4">
              <div className="flex-1">
                <CodeEditor
                  activeFile={activeFile}
                  onSelectFile={setActiveFile}
                  html={displayedHtml}
                  css={displayedCss}
                  js={displayedJs}
                  onChange={handleCodeChange}
                  readOnly={Boolean(pendingPatch)}
                />
              </div>

              <AIEditPanel
                pendingPatch={pendingPatch}
                submitting={aiSubmitting}
                onSubmitInstruction={handleSubmitAIEdit}
                onAcceptAndSave={handleAcceptAndSavePatch}
                onApplyWithoutSaving={handleApplyPatchWithoutSaving}
                onDiscardPatch={handleDiscardPatch}
              />
            </div>

            {/* Right Column: Live Isolated Preview */}
            <div className="min-h-[640px]">
              <LivePreview
                html={previewCode.html}
                css={previewCode.css}
                js={previewCode.js}
                title={project.name}
              />
            </div>
          </motion.div>
        )}
      </main>

      <VersionHistoryModal
        open={historyOpen}
        versions={versions}
        loading={loadingVersions}
        restoringId={restoringId}
        currentVersionNumber={project?.latest_version?.version_number ?? 0}
        onClose={() => setHistoryOpen(false)}
        onRestore={handleRestoreVersion}
      />
    </div>
  );
}