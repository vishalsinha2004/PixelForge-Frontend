import { useCallback, useState, type FormEvent } from 'react';
import { useDropzone, type FileRejection } from 'react-dropzone';
import axios from 'axios';
import { AnimatePresence, motion } from 'framer-motion';
import { FileArchive, Loader2, Upload, X } from 'lucide-react';
import { toast } from 'sonner';
import { projectsApi } from '../../services/projects';
import type { Project } from '../../types/project';

const MAX_ZIP_BYTES = 5 * 1024 * 1024; // 5 MB (matches backend limit)

interface ImportZipModalProps {
  open: boolean;
  onClose: () => void;
  onImported: (project: Project) => void;
}

export function ImportZipModal({
  open,
  onClose,
  onImported,
}: ImportZipModalProps) {
  const [file, setFile] = useState<File | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [importing, setImporting] = useState(false);

  const handleDrop = useCallback(
    (acceptedFiles: File[], rejectedFiles: FileRejection[]) => {
      if (rejectedFiles.length > 0) {
        const err = rejectedFiles[0].errors[0];
        if (err?.code === 'file-too-large') {
          toast.error('ZIP archive must be 5 MB or smaller.');
        } else if (err?.code === 'file-invalid-type') {
          toast.error('Only .zip archives are supported.');
        } else {
          toast.error(err?.message || 'Invalid ZIP archive.');
        }
        return;
      }

      const selected = acceptedFiles[0];
      if (selected) {
        setFile(selected);
      }
    },
    []
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: handleDrop,
    disabled: importing,
    multiple: false,
    maxSize: MAX_ZIP_BYTES,
    accept: {
      'application/zip': ['.zip'],
      'application/x-zip-compressed': ['.zip'],
    },
  });

  const handleClose = () => {
    if (importing) return;
    setFile(null);
    setName('');
    setDescription('');
    onClose();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!file) {
      toast.error('Please select a ZIP archive to import.');
      return;
    }

    setImporting(true);
    try {
      const project = await projectsApi.importZip({
        archive: file,
        name,
        description,
      });
      toast.success(`Imported "${project.name}"!`);
      setFile(null);
      setName('');
      setDescription('');
      onImported(project);
    } catch (error) {
      let message = 'Failed to import ZIP archive.';
      if (axios.isAxiosError(error)) {
        const detail = error.response?.data?.detail;
        if (typeof detail === 'string') message = detail;
      }
      toast.error(message);
    } finally {
      setImporting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={handleClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 6 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel w-full max-w-lg rounded-2xl bg-[#1a1816]/90 p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5 text-[var(--text-ivory)]">
                <FileArchive
                  className="h-5 w-5 text-[var(--accent-clay)]"
                  strokeWidth={1.8}
                />
                <h2 className="text-lg font-semibold tracking-tight">
                  Import HTML/CSS/JS ZIP
                </h2>
              </div>
              <button
                type="button"
                disabled={importing}
                onClick={handleClose}
                aria-label="Close import modal"
                className="rounded-lg p-1.5 text-[var(--text-stone)] transition hover:bg-white/[0.08] hover:text-[var(--text-ivory)] disabled:opacity-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-stone)]">
              Upload a standard HTML5, CSS3, and Vanilla JS website archive (max
              5 MB). Unsafe file types and path traversal entries are
              automatically rejected.
            </p>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {file ? (
                <div className="flex items-center justify-between rounded-xl border border-[var(--accent-clay)]/40 bg-[var(--accent-clay)]/10 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-[var(--text-ivory)]">
                      {file.name}
                    </p>
                    <p className="font-mono-code text-[11px] text-[var(--text-stone)]">
                      {(file.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={importing}
                    onClick={() => setFile(null)}
                    aria-label="Remove selected ZIP"
                    className="rounded-lg p-1 text-[var(--text-stone)] transition hover:bg-white/[0.08] hover:text-[var(--text-ivory)]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div
                  {...getRootProps()}
                  className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-6 py-8 text-center transition duration-200 ${
                    isDragActive
                      ? 'border-[var(--accent-clay)] bg-[var(--accent-clay)]/10'
                      : 'border-white/15 bg-black/25 hover:border-[var(--accent-clay)]/50 hover:bg-black/35'
                  }`}
                >
                  <input {...getInputProps()} />
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-[var(--accent-clay)]">
                    <Upload className="h-5 w-5" strokeWidth={1.8} />
                  </div>
                  <p className="mt-3 text-sm font-medium text-[var(--text-ivory)]">
                    {isDragActive
                      ? 'Drop your ZIP archive here'
                      : 'Drag and drop a .zip file, or click to browse'}
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-stone)]">
                    Must include an index.html file · Up to 5 MB
                  </p>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium tracking-wide text-[var(--text-stone)]">
                  Project name{' '}
                  <span className="font-normal opacity-65">(optional)</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={importing}
                  placeholder="Defaults to archive filename"
                  className="glass-input mt-1.5 w-full rounded-xl px-3.5 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium tracking-wide text-[var(--text-stone)]">
                  Description{' '}
                  <span className="font-normal opacity-65">(optional)</span>
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  disabled={importing}
                  placeholder="Short note about this imported website"
                  className="glass-input mt-1.5 w-full rounded-xl px-3.5 py-2 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  disabled={importing}
                  onClick={handleClose}
                  className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-medium text-[var(--text-stone)] transition hover:bg-white/[0.08] hover:text-[var(--text-ivory)] disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={importing || !file}
                  className="btn-clay inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold shadow-sm"
                >
                  {importing && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>Import Project</span>
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}