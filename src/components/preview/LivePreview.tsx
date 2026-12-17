import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Monitor,
  RotateCw,
  ShieldCheck,
  Smartphone,
  Tablet,
  Terminal,
  Trash2,
} from 'lucide-react';
import {
  PREVIEW_MESSAGE_SOURCE,
  buildPreviewDocument,
} from '../../utils/previewBuilder';

type Viewport = 'desktop' | 'tablet' | 'mobile';
type LogLevel = 'log' | 'warn' | 'error';

interface ConsoleEntry {
  id: number;
  level: LogLevel;
  message: string;
}

interface LivePreviewProps {
  html: string;
  css: string;
  js: string;
  title?: string;
}

const VIEWPORT_WIDTHS: Record<Viewport, string> = {
  desktop: '100%',
  tablet: '768px',
  mobile: '375px',
};

const VIEWPORT_OPTIONS: { key: Viewport; label: string; icon: typeof Monitor }[] =
  [
    { key: 'desktop', label: 'Desktop viewport', icon: Monitor },
    { key: 'tablet', label: 'Tablet viewport', icon: Tablet },
    { key: 'mobile', label: 'Mobile viewport', icon: Smartphone },
  ];

export function LivePreview({
  html,
  css,
  js,
  title = 'Website Preview',
}: LivePreviewProps) {
  const [viewport, setViewport] = useState<Viewport>('desktop');
  const [reloadKey, setReloadKey] = useState(0);
  const [consoleOpen, setConsoleOpen] = useState(false);
  const [logs, setLogs] = useState<ConsoleEntry[]>([]);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const nextLogId = useRef(1);

  const channelId = useMemo(() => `preview-${reloadKey}`, [reloadKey]);

  const srcDoc = useMemo(
    () => buildPreviewDocument(html, css, js, channelId),
    [html, css, js, channelId]
  );

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.source !== iframeRef.current?.contentWindow) return;
      const data = event.data as {
        source?: string;
        channelId?: string;
        level?: LogLevel;
        message?: string;
      } | null;

      if (
        !data ||
        data.source !== PREVIEW_MESSAGE_SOURCE ||
        data.channelId !== channelId ||
        typeof data.message !== 'string'
      ) {
        return;
      }

      const level: LogLevel =
        data.level === 'error' || data.level === 'warn' ? data.level : 'log';

      setLogs((prev) => [
        ...prev.slice(-99),
        { id: nextLogId.current++, level, message: data.message! },
      ]);
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [channelId]);

  const errorCount = logs.filter((entry) => entry.level === 'error').length;

  const handleReload = () => {
    setLogs([]);
    setReloadKey((k) => k + 1);
  };

  return (
    <div className="glass-panel flex h-full flex-col overflow-hidden rounded-2xl">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-black/25 px-3 py-2">
        <div className="flex items-center gap-0.5 rounded-lg border border-white/[0.08] bg-black/30 p-0.5">
          {VIEWPORT_OPTIONS.map(({ key, label, icon: Icon }) => {
            const isActive = viewport === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setViewport(key)}
                aria-label={label}
                className="relative rounded-md p-1.5 transition-colors"
              >
                {isActive && (
                  <motion.span
                    layoutId="preview-viewport-pill"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    className="absolute inset-0 rounded-md bg-[var(--accent-clay)]"
                  />
                )}
                <Icon
                  className={`relative z-10 h-4 w-4 ${
                    isActive
                      ? 'text-white'
                      : 'text-[var(--text-stone)] hover:text-[var(--text-ivory)]'
                  }`}
                />
              </button>
            );
          })}
        </div>

        <span className="font-mono-code inline-flex items-center gap-1.5 text-[11px] text-[var(--text-stone)]">
          <ShieldCheck className="h-3.5 w-3.5 text-[var(--accent-sage)]" />
          <span>
            Sandbox · {viewport} ({VIEWPORT_WIDTHS[viewport]})
          </span>
        </span>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setConsoleOpen((open) => !open)}
            aria-label="Toggle preview console"
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition ${
              consoleOpen
                ? 'border border-white/10 bg-white/[0.08] text-[var(--text-ivory)]'
                : 'text-[var(--text-stone)] hover:bg-white/[0.06] hover:text-[var(--text-ivory)]'
            }`}
          >
            {errorCount > 0 ? (
              <AlertTriangle className="h-3.5 w-3.5 text-red-400" />
            ) : (
              <Terminal className="h-3.5 w-3.5" />
            )}
            <span>Console</span>
            {logs.length > 0 && (
              <span
                className={`font-mono-code rounded px-1.5 py-0.2 text-[10px] ${
                  errorCount > 0
                    ? 'bg-red-500/20 text-red-300'
                    : 'bg-white/10 text-[var(--text-ivory)]'
                }`}
              >
                {logs.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={handleReload}
            aria-label="Reload preview"
            className="rounded-lg p-1.5 text-[var(--text-stone)] transition hover:bg-white/[0.06] hover:text-[var(--text-ivory)]"
          >
            <RotateCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex flex-1 justify-center overflow-auto bg-[#0e0d0c]/80 p-3">
        <iframe
          ref={iframeRef}
          key={reloadKey}
          title={title}
          srcDoc={srcDoc}
          sandbox="allow-scripts"
          referrerPolicy="no-referrer"
          style={{ width: VIEWPORT_WIDTHS[viewport] }}
          className="h-full min-h-[480px] rounded-xl border border-white/10 bg-white shadow-2xl transition-all duration-200"
        />
      </div>

      <AnimatePresence initial={false}>
        {consoleOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-white/[0.08] bg-[#11100f]/95"
          >
            <div className="flex items-center justify-between border-b border-white/[0.06] px-3 py-1.5">
              <span className="font-mono-code text-[11px] font-medium text-[var(--text-stone)]">
                Preview Runtime Console
              </span>
              <button
                type="button"
                onClick={() => setLogs([])}
                aria-label="Clear console"
                className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] text-[var(--text-stone)] transition hover:bg-white/[0.08] hover:text-[var(--text-ivory)]"
              >
                <Trash2 className="h-3 w-3" />
                <span>Clear</span>
              </button>
            </div>
            <div className="font-mono-code max-h-36 overflow-auto p-2 text-xs">
              {logs.length === 0 ? (
                <p className="px-1 py-2 text-[var(--text-stone)]/70">
                  No console output yet.
                </p>
              ) : (
                logs.map((entry) => (
                  <div
                    key={entry.id}
                    className={`rounded-md px-2 py-1 ${
                      entry.level === 'error'
                        ? 'bg-red-500/10 text-red-300'
                        : entry.level === 'warn'
                          ? 'bg-amber-400/10 text-amber-300'
                          : 'text-[var(--text-ivory)]/85'
                    }`}
                  >
                    <span className="mr-2 uppercase opacity-60">
                      [{entry.level}]
                    </span>
                    {entry.message}
                  </div>
                ))
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}