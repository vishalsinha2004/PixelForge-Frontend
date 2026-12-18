import { useCallback, useEffect, useState } from 'react';
import { useDropzone, type FileRejection } from 'react-dropzone';
import { AnimatePresence, motion } from 'framer-motion';
import {
  FileImage,
  ImagePlus,
  Maximize2,
  RefreshCw,
  Upload,
  X,
} from 'lucide-react';
import { toast } from 'sonner';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

interface ScreenshotUploadProps {
  file: File | null;
  onFileChange: (file: File | null) => void;
  disabled?: boolean;
}

function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function ScreenshotUpload({
  file,
  onFileChange,
  disabled = false,
}: ScreenshotUploadProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  // Keep object URL cleanly synced with the selected file prop
  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      setLightboxOpen(false);
      return;
    }

    const nextUrl = URL.createObjectURL(file);
    setPreviewUrl(nextUrl);

    return () => {
      URL.revokeObjectURL(nextUrl);
    };
  }, [file]);

  // Close full-screen preview modal on Escape
  useEffect(() => {
    if (!lightboxOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLightboxOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [lightboxOpen]);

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

      onFileChange(selected);
    },
    [onFileChange]
  );

  const handleClear = () => {
    setLightboxOpen(false);
    onFileChange(null);
  };

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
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
      <>
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="group relative overflow-hidden rounded-2xl border border-white/[0.18] bg-gradient-to-br from-white/[0.08] via-black/75 to-white/[0.04] shadow-[0_20px_54px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.28)] backdrop-blur-2xl"
        >
          {/* Hidden input keeps Replace button functional in preview mode */}
          <input {...getInputProps()} />

          {/* 30% Frosted White Glass Header Bar */}
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-black/10 bg-white/[0.92] px-4 py-2.5 text-black backdrop-blur-xl">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-black text-white shadow-sm">
                <FileImage className="h-4 w-4" strokeWidth={1.9} />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-black">
                  {file.name}
                </p>
                <p className="font-mono-code text-[11px] font-medium text-neutral-600">
                  {formatFileSize(file.size)} · Ready to convert
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={disabled}
                onClick={() => setLightboxOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-black/15 bg-black/[0.06] px-3 py-1.5 text-xs font-semibold text-black transition hover:bg-black hover:text-white disabled:opacity-45"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Preview</span>
              </button>

              <button
                type="button"
                disabled={disabled}
                onClick={open}
                className="inline-flex items-center gap-1.5 rounded-full border border-black/15 bg-black/[0.06] px-3 py-1.5 text-xs font-semibold text-black transition hover:bg-black hover:text-white disabled:opacity-45"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Replace</span>
              </button>

              <button
                type="button"
                disabled={disabled}
                onClick={handleClear}
                aria-label="Remove screenshot"
                className="rounded-full bg-black p-1.5 text-white transition hover:bg-neutral-800 disabled:opacity-45"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* 70% Black Mirrored Preview Stage with Specular Gloss */}
          <div
            onClick={() => setLightboxOpen(true)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setLightboxOpen(true);
              }
            }}
            className="relative flex max-h-80 cursor-zoom-in items-center justify-center overflow-hidden bg-gradient-to-b from-white/[0.05] via-black/70 to-black/90 p-5"
          >
            {/* Top mirror sheen */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/[0.09] to-transparent"
            />

            {/* Subtle hover shine sweep */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/[0.14] to-transparent opacity-0 transition-all duration-700 group-hover:left-[120%] group-hover:opacity-100"
            />

            <img
              src={previewUrl}
              alt="Uploaded website screenshot preview"
              className="relative z-10 max-h-68 rounded-xl border border-white/[0.2] object-contain shadow-[0_18px_48px_rgba(0,0,0,0.85)] transition-transform duration-300 group-hover:scale-[1.015]"
            />

            {/* Glossy floor mirror glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-2 h-8 w-2/3 rounded-full bg-white/[0.07] blur-2xl"
            />
          </div>
        </motion.div>

        {/* Full-Screen Frosted Glass Lightbox Modal */}
        <AnimatePresence>
          {lightboxOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setLightboxOpen(false)}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-xl sm:p-8"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97, y: 6 }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                onClick={(e) => e.stopPropagation()}
                className="relative flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-white/[0.18] bg-[#0a0a0a]/95 shadow-[0_30px_90px_rgba(0,0,0,0.95),inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-2xl"
              >
                <div className="flex items-center justify-between border-b border-white/[0.12] bg-white/[0.92] px-5 py-3 text-black">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-black">
                      {file.name}
                    </p>
                    <p className="font-mono-code text-[11px] text-neutral-600">
                      {formatFileSize(file.size)} · Full Screenshot Preview
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(false)}
                    aria-label="Close full preview"
                    className="rounded-full bg-black p-1.5 text-white transition hover:bg-neutral-800"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex flex-1 items-center justify-center overflow-auto bg-black/75 p-4 sm:p-6">
                  <img
                    src={previewUrl}
                    alt="Full-size uploaded website screenshot"
                    className="max-h-[75vh] rounded-xl border border-white/[0.16] object-contain shadow-2xl"
                  />
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </>
    );
  }

  return (
    <div
      {...getRootProps()}
      className={`group relative flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border px-6 py-11 text-center backdrop-blur-2xl transition-all duration-300 sm:py-12 ${
        isDragActive
          ? 'border-white bg-white/[0.14] shadow-[0_0_0_3px_rgba(255,255,255,0.2),0_20px_56px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.5)]'
          : 'border-white/[0.18] bg-gradient-to-br from-white/[0.08] via-black/65 to-white/[0.04] shadow-[0_18px_48px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.28),inset_0_-1px_0_rgba(255,255,255,0.08)] hover:border-white/45 hover:from-white/[0.12] hover:via-black/55 hover:to-white/[0.07]'
      } ${disabled ? 'cursor-not-allowed opacity-55' : ''}`}
    >
      <input {...getInputProps()} />

      {/* Upper Mirror Reflection Plane */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[48%] bg-gradient-to-b from-white/[0.11] via-white/[0.03] to-transparent"
      />

      {/* Top Specular Mirror Edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/75 to-transparent"
      />

      {/* Continuous Diagonal Shining Light Sweep */}
      {!disabled && (
        <motion.div
          aria-hidden="true"
          initial={{ x: '-140%' }}
          animate={{ x: '260%' }}
          transition={{
            duration: 2.8,
            repeat: Infinity,
            repeatDelay: 3.4,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/[0.16] to-transparent"
        />
      )}

      {/* Subtle Modern Studio Corner Brackets */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-3.5 top-3.5 h-3.5 w-3.5 rounded-tl-md border-l border-t border-white/30 transition-colors group-hover:border-white/70"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-3.5 top-3.5 h-3.5 w-3.5 rounded-tr-md border-r border-t border-white/30 transition-colors group-hover:border-white/70"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3.5 left-3.5 h-3.5 w-3.5 rounded-bl-md border-b border-l border-white/30 transition-colors group-hover:border-white/70"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3.5 right-3.5 h-3.5 w-3.5 rounded-br-md border-b border-r border-white/30 transition-colors group-hover:border-white/70"
      />

      {/* Mirrored Center Icon + Soft Floor Reflection */}
      <div className="relative z-10 flex flex-col items-center">
        <div className="relative">
          <div
            className={`flex h-14 w-14 items-center justify-center rounded-2xl border transition-all duration-300 ${
              isDragActive
                ? 'scale-105 border-white bg-white text-black shadow-[0_0_32px_rgba(255,255,255,0.45)]'
                : 'border-white/80 bg-white text-black shadow-[0_12px_30px_rgba(255,255,255,0.18)] group-hover:-translate-y-0.5 group-hover:shadow-[0_16px_36px_rgba(255,255,255,0.28)]'
            }`}
          >
            {isDragActive ? (
              <Upload className="h-6 w-6" strokeWidth={2} />
            ) : (
              <ImagePlus className="h-6 w-6" strokeWidth={1.9} />
            )}
          </div>

          {/* Subtle Mirrored Reflection Beneath Icon */}
          <div
            aria-hidden="true"
            className="mx-auto mt-1.5 h-2.5 w-11 rounded-full bg-white/25 blur-md transition-opacity duration-300 group-hover:bg-white/40"
          />
        </div>

        <p className="mt-4 text-base font-bold tracking-tight text-white">
          {isDragActive
            ? 'Release to drop your screenshot'
            : 'Drop a website screenshot to mirror into code'}
        </p>

        <p className="mt-1 max-w-md text-xs leading-relaxed text-neutral-400">
          Upload a webpage capture, Figma frame, or wireframe — PixelForge reads
          its layout, spacing, and typography automatically.
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-black shadow-[0_6px_20px_rgba(255,255,255,0.16)] transition group-hover:bg-neutral-200">
            <Upload className="h-3.5 w-3.5" strokeWidth={2} />
            <span>Browse Screenshot</span>
          </span>

          <span className="font-mono-code rounded-full border border-white/[0.14] bg-black/50 px-3 py-1.5 text-[10px] font-medium uppercase tracking-wider text-neutral-300 backdrop-blur-md">
            PNG · JPG · WebP · Max 10 MB
          </span>
        </div>
      </div>

      {/* Bottom Specular Rim Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-16 bottom-0 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent"
      />
    </div>
  );
}