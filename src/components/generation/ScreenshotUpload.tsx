import { useCallback, useEffect, useState } from 'react';
import { useDropzone, type FileRejection } from 'react-dropzone';
import { ImagePlus, Upload, X } from 'lucide-react';
import { toast } from 'sonner';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

interface ScreenshotUploadProps {
  file: File | null;
  onFileChange: (file: File | null) => void;
  disabled?: boolean;
}

export function ScreenshotUpload({
  file,
  onFileChange,
  disabled = false,
}: ScreenshotUploadProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleDrop = useCallback(
    (acceptedFiles: File[], rejectedFiles: FileRejection[]) => {
      if (rejectedFiles.length > 0) {
        const firstError = rejectedFiles[0].errors[0];
        if (firstError?.code === 'file-too-large') {
          toast.error('Screenshot must be 10 MB or smaller.');
        } else if (firstError?.code === 'file-invalid-type') {
          toast.error('Only PNG, JPEG, and WebP images are supported.');
        } else {
          toast.error(firstError?.message || 'Invalid screenshot file.');
        }
        return;
      }

      const selected = acceptedFiles[0];
      if (!selected) return;

      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
      setPreviewUrl(URL.createObjectURL(selected));
      onFileChange(selected);
    },
    [onFileChange, previewUrl]
  );

  const handleClear = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    onFileChange(null);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: handleDrop,
    disabled,
    multiple: false,
    maxSize: MAX_FILE_SIZE,
    accept: {
      'image/png': ['.png'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/webp': ['.webp'],
    },
  });

  if (file && previewUrl) {
    return (
      <div className="overflow-hidden rounded-xl border border-slate-700 bg-slate-950">
        <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-white">
              {file.name}
            </p>
            <p className="text-xs text-slate-400">
              {(file.size / (1024 * 1024)).toFixed(2)} MB
            </p>
          </div>
          <button
            type="button"
            disabled={disabled}
            onClick={handleClear}
            aria-label="Remove screenshot"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex max-h-80 justify-center overflow-auto bg-slate-900/50 p-4">
          <img
            src={previewUrl}
            alt="Uploaded website screenshot preview"
            className="max-h-72 rounded-lg border border-slate-800 object-contain"
          />
        </div>
      </div>
    );
  }

  return (
    <div
      {...getRootProps()}
      className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-12 text-center transition ${
        isDragActive
          ? 'border-indigo-500 bg-indigo-500/10'
          : 'border-slate-700 bg-slate-950/60 hover:border-slate-500'
      } ${disabled ? 'cursor-not-allowed opacity-60' : ''}`}
    >
      <input {...getInputProps()} />
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 text-indigo-400">
        {isDragActive ? (
          <Upload className="h-6 w-6" />
        ) : (
          <ImagePlus className="h-6 w-6" />
        )}
      </div>
      <p className="mt-4 text-sm font-medium text-white">
        {isDragActive
          ? 'Drop your screenshot here'
          : 'Drag and drop a website screenshot, or click to browse'}
      </p>
      <p className="mt-1 text-xs text-slate-400">
        Supports PNG, JPEG, and WebP up to 10 MB
      </p>
    </div>
  );
}