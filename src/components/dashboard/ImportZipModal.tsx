import { useCallback, useState } from 'react';
import { useDropzone, type FileRejection } from 'react-dropzone';
import axios from 'axios';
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

  if (!open) return null;

  const handleClose = () => {
    if (importing) return;
    setFile(null);
    setName('');
    setDescription('');
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-950 p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-white">
            <FileArchive className="h-5 w-5 text-indigo-400" />
            <h2 className="text-lg font-semibold">Import HTML/CSS/JS ZIP</h2>
          </div>
          <button
            type="button"
            disabled={importing}
            onClick={handleClose}
            aria-label="Close import modal"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-1 text-xs text-slate-400">
          Upload a standard HTML5, CSS3, and Vanilla JS website archive (max 5
          MB). Unsafe file types and path traversal entries are automatically
          rejected.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {file ? (
            <div className="flex items-center justify-between rounded-xl border border-indigo-500/40 bg-indigo-500/10 px-4 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-white">
                  {file.name}
                </p>
                <p className="text-xs text-slate-400">
                  {(file.size / 1024).toFixed(1)} KB
                </p>
              </div>
              <button
                type="button"
                disabled={importing}
                onClick={() => setFile(null)}
                aria-label="Remove selected ZIP"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div
              {...getRootProps()}
              className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-8 text-center transition ${
                isDragActive
                  ? 'border-indigo-500 bg-indigo-500/10'
                  : 'border-slate-700 bg-slate-900/60 hover:border-slate-500'
              }`}
            >
              <input {...getInputProps()} />
              <Upload className="h-6 w-6 text-indigo-400" />
              <p className="mt-3 text-sm font-medium text-white">
                {isDragActive
                  ? 'Drop your ZIP archive here'
                  : 'Drag and drop a .zip file, or click to browse'}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Must include an index.html file · Up to 5 MB
              </p>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-300">
              Project name{' '}
              <span className="font-normal text-slate-500">(optional)</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={importing}
              placeholder="Defaults to archive filename"
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300">
              Description{' '}
              <span className="font-normal text-slate-500">(optional)</span>
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={importing}
              placeholder="Short note about this imported website"
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              disabled={importing}
              onClick={handleClose}
              className="rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={importing || !file}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {importing && <Loader2 className="h-4 w-4 animate-spin" />}
              Import Project
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}