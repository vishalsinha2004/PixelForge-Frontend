import { formatDistanceToNow } from 'date-fns';
import { AnimatePresence, motion } from 'framer-motion';
import { History, Loader2, RotateCcw, X } from 'lucide-react';
import type { ProjectVersion } from '../../types/project';

interface VersionHistoryModalProps {
  open: boolean;
  versions: ProjectVersion[];
  loading: boolean;
  restoringId: string | null;
  currentVersionNumber: number;
  onClose: () => void;
  onRestore: (version: ProjectVersion) => Promise<void>;
}

export function VersionHistoryModal({
  open,
  versions,
  loading,
  restoringId,
  currentVersionNumber,
  onClose,
  onRestore,
}: VersionHistoryModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={() => {
            if (!restoringId) onClose();
          }}
          className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm"
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 36 }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-md flex-col border-l border-white/10 bg-[#161412]/90 shadow-2xl backdrop-blur-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
              <div className="flex items-center gap-2.5 text-[var(--text-ivory)]">
                <History
                  className="h-5 w-5 text-[var(--accent-clay)]"
                  strokeWidth={1.8}
                />
                <h2 className="text-base font-semibold tracking-tight">
                  Version History
                </h2>
              </div>
              <button
                type="button"
                disabled={Boolean(restoringId)}
                onClick={onClose}
                aria-label="Close version history"
                className="rounded-lg p-1.5 text-[var(--text-stone)] transition hover:bg-white/[0.08] hover:text-[var(--text-ivory)] disabled:opacity-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-auto p-4">
              {loading ? (
                <div className="flex justify-center py-12">
                  <Loader2 className="h-6 w-6 animate-spin text-[var(--accent-clay)]" />
                </div>
              ) : versions.length === 0 ? (
                <p className="py-10 text-center text-sm text-[var(--text-stone)]">
                  No saved versions yet.
                </p>
              ) : (
                <ul className="space-y-3">
                  {versions.map((ver) => {
                    const isLatest =
                      ver.version_number === currentVersionNumber;
                    const isRestoring = restoringId === ver.id;

                    return (
                      <li
                        key={ver.id}
                        className="glass-card rounded-xl p-4"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono-code inline-flex items-center gap-2 text-sm font-semibold text-[var(--text-ivory)]">
                            v{ver.version_number}
                            {isLatest && (
                              <span className="rounded-full border border-[var(--accent-sage)]/35 bg-[var(--accent-sage)]/15 px-2 py-0.5 font-sans text-[10px] font-medium text-[var(--accent-sage)]">
                                Latest
                              </span>
                            )}
                          </span>
                          <span className="text-xs text-[var(--text-stone)]/80">
                            {formatDistanceToNow(new Date(ver.created_at), {
                              addSuffix: true,
                            })}
                          </span>
                        </div>

                        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[var(--text-stone)]">
                          {ver.prompt_used || 'Manual save'}
                        </p>

                        {!isLatest && (
                          <button
                            type="button"
                            disabled={restoringId !== null}
                            onClick={() => void onRestore(ver)}
                            className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-[var(--text-ivory)] transition hover:border-[var(--accent-clay)] hover:bg-[var(--accent-clay)] hover:text-white disabled:opacity-50"
                          >
                            {isRestoring ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <RotateCcw className="h-3.5 w-3.5" />
                            )}
                            <span>Restore v{ver.version_number}</span>
                          </button>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}