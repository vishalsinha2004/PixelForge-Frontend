import { formatDistanceToNow } from 'date-fns';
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
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col border-l border-slate-800 bg-slate-950 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2 text-white">
            <History className="h-5 w-5 text-indigo-400" />
            <h2 className="text-base font-semibold">Version History</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close version history"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-4">
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-indigo-400" />
            </div>
          ) : versions.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-400">
              No saved versions yet.
            </p>
          ) : (
            <ul className="space-y-3">
              {versions.map((ver) => {
                const isLatest = ver.version_number === currentVersionNumber;
                const isRestoring = restoringId === ver.id;

                return (
                  <li
                    key={ver.id}
                    className="rounded-xl border border-slate-800 bg-slate-900/70 p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-sm font-semibold text-white">
                        v{ver.version_number}
                        {isLatest && (
                          <span className="rounded bg-indigo-500/20 px-2 py-0.5 text-[11px] font-medium text-indigo-300">
                            Latest
                          </span>
                        )}
                      </span>
                      <span className="text-xs text-slate-500">
                        {formatDistanceToNow(new Date(ver.created_at), {
                          addSuffix: true,
                        })}
                      </span>
                    </div>

                    <p className="mt-2 line-clamp-2 text-xs text-slate-400">
                      {ver.prompt_used || 'Manual save'}
                    </p>

                    {!isLatest && (
                      <button
                        type="button"
                        disabled={restoringId !== null}
                        onClick={() => void onRestore(ver)}
                        className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-indigo-500 hover:bg-indigo-600 hover:text-white disabled:opacity-50"
                      >
                        {isRestoring ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <RotateCcw className="h-3.5 w-3.5" />
                        )}
                        Restore v{ver.version_number}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}