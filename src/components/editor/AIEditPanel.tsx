import { useState } from 'react';
import { Check, Loader2, Sparkles, X } from 'lucide-react';
import type { AIEditResponse } from '../../types/project';

interface AIEditPanelProps {
  pendingPatch: AIEditResponse | null;
  submitting: boolean;
  onSubmitInstruction: (instruction: string) => Promise<void>;
  onAcceptAndSave: () => Promise<void>;
  onApplyWithoutSaving: () => void;
  onDiscardPatch: () => void;
}

const QUICK_PROMPTS = [
  'Change the background to dark mode',
  'Make the navigation bar responsive on mobile',
  'Add a pricing section with 3 tiers',
  'Improve button hover animations and spacing',
];

export function AIEditPanel({
  pendingPatch,
  submitting,
  onSubmitInstruction,
  onAcceptAndSave,
  onApplyWithoutSaving,
  onDiscardPatch,
}: AIEditPanelProps) {
  const [instruction, setInstruction] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (instruction.trim().length < 3 || submitting) return;
    await onSubmitInstruction(instruction.trim());
    setInstruction('');
  };

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-4">
      <div className="flex items-center gap-2 text-sm font-semibold text-white">
        <Sparkles className="h-4 w-4 text-indigo-400" />
        AI Targeted Editor
      </div>
      <p className="mt-1 text-xs text-slate-400">
        Request a specific change. PixelForge AI modifies only the relevant
        files and shows a diff before saving.
      </p>

      {pendingPatch ? (
        <div className="mt-4 space-y-3 rounded-xl border border-indigo-500/40 bg-indigo-950/20 p-3.5">
          <div>
            <p className="text-xs font-semibold text-indigo-300 uppercase">
              Proposed Patch ({pendingPatch.modified_files.join(', ') || 'No file changes'})
            </p>
            <p className="mt-1 text-sm text-slate-200">
              {pendingPatch.change_summary}
            </p>
          </div>

          {pendingPatch.modified_files.length > 0 && (
            <div className="max-h-48 space-y-2 overflow-auto rounded-lg border border-slate-800 bg-slate-950 p-2.5 font-mono text-[11px]">
              {pendingPatch.modified_files.map((filename) => (
                <div key={filename}>
                  <p className="mb-1 font-semibold text-indigo-300">
                    {filename}
                  </p>
                  <pre className="whitespace-pre-wrap text-slate-300">
                    {pendingPatch.diffs[filename]}
                  </pre>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              disabled={submitting}
              onClick={() => void onAcceptAndSave()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-60"
            >
              <Check className="h-3.5 w-3.5" />
              Accept & Save Version
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={onApplyWithoutSaving}
              className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700"
            >
              Apply to Editor Only
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={onDiscardPatch}
              className="inline-flex items-center gap-1 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-300 transition hover:bg-red-500/20"
            >
              <X className="h-3.5 w-3.5" />
              Discard
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((chip) => (
              <button
                key={chip}
                type="button"
                disabled={submitting}
                onClick={() => setInstruction(chip)}
                className="rounded-full border border-slate-800 bg-slate-950 px-2.5 py-1 text-[11px] text-slate-300 transition hover:border-indigo-500/50 hover:text-white"
              >
                {chip}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="mt-3 flex gap-2">
            <input
              type="text"
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
              disabled={submitting}
              placeholder="e.g. Change primary button color to emerald and add hover lift..."
              className="flex-1 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={submitting || instruction.trim().length < 3}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Editing...
                </>
              ) : (
                'Apply AI Edit'
              )}
            </button>
          </form>
        </>
      )}
    </div>
  );
}