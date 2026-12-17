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
      <div className="overflow-hidden rounded-xl border border-white/10 bg-black/30 backdrop-blur-md">
        <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-2.5">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-[var(--text-ivory)]">
              {file.name}
            </p>
            <p className="font-mono-code text-[11px] text-[var(--text-stone)]">
              {(file.size / (1024 * 1024)).toFixed(2)} MB
            </p>
          </div>
          <button
            type="button"
            disabled={disabled}
            onClick={handleClear}
            aria-label="Remove screenshot"
            className="rounded-lg p-1.5 text-[var(--text-stone)] transition hover:bg-white/[0.08] hover:text-[var(--text-ivory)] disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex max-h-80 justify-center overflow-auto bg-black/25 p-4">
          <img
            src={previewUrl}
            alt="Uploaded website screenshot preview"
            className="max-h-72 rounded-lg border border-white/10 object-contain shadow-lg"
          />
        </div>
      </div>
    );
  }

  return (
    <div
      {...getRootProps()}
      className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-6 py-12 text-center transition duration-200 ${
        isDragActive
          ? 'border-[var(--accent-clay)] bg-[var(--accent-clay)]/10'
          : 'border-white/15 bg-black/25 hover:border-[var(--accent-clay)]/50 hover:bg-black/35'
      } ${disabled ? 'cursor-not-allowed opacity-60' : ''}`}
    >
      <input {...getInputProps()} />
      <div
        className={`flex h-12 w-12 items-center justify-center rounded-xl border transition-colors ${
          isDragActive
            ? 'border-[var(--accent-clay)]/40 bg-[var(--accent-clay)]/15 text-[var(--accent-clay)]'
            : 'border-white/10 bg-white/[0.05] text-[var(--accent-clay)]'
        }`}
      >
        {isDragActive ? (
          <Upload className="h-5 w-5" strokeWidth={1.8} />
        ) : (
          <ImagePlus className="h-5 w-5" strokeWidth={1.8} />
        )}
      </div>
      <p className="mt-4 text-sm font-medium text-[var(--text-ivory)]">
        {isDragActive
          ? 'Drop your screenshot here'
          : 'Drag and drop a website screenshot, or click to browse'}
      </p>
      <p className="mt-1 text-xs text-[var(--text-stone)]">
        Supports PNG, JPEG, and WebP up to 10 MB
      </p>
    </div>
  );
}