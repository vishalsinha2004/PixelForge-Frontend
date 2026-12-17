import { useState, type FormEvent } from 'react';
import { Check, Loader2, Wand2, X } from 'lucide-react';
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

function renderDiffLines(diffText: string) {
  return diffText.split('\n').map((line, index) => {
    let lineClass = 'text-[var(--text-stone)]';
    if (line.startsWith('+') && !line.startsWith('+++')) {
      lineClass = 'bg-[var(--accent-sage)]/15 text-[#a9c9b0]';
    } else if (line.startsWith('-') && !line.startsWith('---')) {
      lineClass = 'bg-red-500/10 text-red-300';
    } else if (line.startsWith('@@')) {
      lineClass = 'text-[var(--accent-clay-hover)]';
    }

    return (
      <div key={index} className={`px-2 py-0.5 ${lineClass}`}>
        {line || ' '}
      </div>
    );
  });
}

export function AIEditPanel({
  pendingPatch,
  submitting,
  onSubmitInstruction,
  onAcceptAndSave,
  onApplyWithoutSaving,
  onDiscardPatch,
}: AIEditPanelProps) {
  const [instruction, setInstruction] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (instruction.trim().length < 3 || submitting) return;
    await onSubmitInstruction(instruction.trim());
    setInstruction('');
  };

  return (
    <div className="glass-panel rounded-2xl p-4">
      <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-ivory)]">
        <Wand2 className="h-4 w-4 text-[var(--accent-clay)]" strokeWidth={1.8} />
        <span>Targeted AI Editor</span>
      </div>
      <p className="mt-1 text-xs text-[var(--text-stone)]">
        Request a specific change. PixelForge modifies only the relevant files
        and lets you review the diff before saving.
      </p>

      {pendingPatch ? (
        <div className="mt-4 space-y-3 rounded-xl border border-[var(--accent-clay)]/35 bg-[var(--accent-clay)]/[0.08] p-3.5">
          <div>
            <p className="font-mono-code text-[11px] font-medium uppercase tracking-wider text-[var(--accent-clay-hover)]">
              Proposed Patch (
              {pendingPatch.modified_files.join(', ') || 'No file changes'})
            </p>
            <p className="mt-1 text-sm text-[var(--text-ivory)]">
              {pendingPatch.change_summary}
            </p>
          </div>

          {pendingPatch.modified_files.length > 0 && (
            <div className="font-mono-code max-h-48 space-y-2.5 overflow-auto rounded-xl border border-white/[0.08] bg-[#121110]/85 py-2 text-[11px]">
              {pendingPatch.modified_files.map((filename) => (
                <div key={filename}>
                  <p className="mb-1 px-2.5 font-semibold text-[var(--text-ivory)]/90">
                    {filename}
                  </p>
                  <div className="whitespace-pre-wrap">
                    {renderDiffLines(pendingPatch.diffs[filename] || '')}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              disabled={submitting}
              onClick={() => void onAcceptAndSave()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-sage)] px-3 py-1.5 text-xs font-semibold text-[#101411] transition hover:brightness-110 disabled:opacity-60"
            >
              <Check className="h-3.5 w-3.5" strokeWidth={2.2} />
              <span>Accept &amp; Save Version</span>
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={onApplyWithoutSaving}
              className="rounded-lg border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-[var(--text-ivory)] transition hover:border-white/20 hover:bg-white/[0.1]"
            >
              Apply to Editor Only
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={onDiscardPatch}
              className="inline-flex items-center gap-1 rounded-lg border border-red-400/25 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-300 transition hover:bg-red-500/20"
            >
              <X className="h-3.5 w-3.5" />
              <span>Discard</span>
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
                className="rounded-full border border-white/[0.09] bg-white/[0.03] px-2.5 py-1 text-[11px] text-[var(--text-stone)] transition hover:border-[var(--accent-clay)]/50 hover:bg-white/[0.07] hover:text-[var(--text-ivory)]"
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
              placeholder="e.g. Change primary button color to warm sage and add hover lift..."
              className="glass-input flex-1 rounded-xl px-3.5 py-2 text-sm disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={submitting || instruction.trim().length < 3}
              className="btn-clay inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold shadow-sm"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Editing...</span>
                </>
              ) : (
                <span>Apply Edit</span>
              )}
            </button>
          </form>
        </>
      )}
    </div>
  );
}