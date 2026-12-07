import { useEffect, useMemo, useRef, useState } from 'react';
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
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/70 px-3 py-2">
        <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 p-0.5">
          <button
            type="button"
            onClick={() => setViewport('desktop')}
            aria-label="Desktop viewport"
            className={`rounded-md p-1.5 transition ${
              viewport === 'desktop'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Monitor className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setViewport('tablet')}
            aria-label="Tablet viewport"
            className={`rounded-md p-1.5 transition ${
              viewport === 'tablet'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Tablet className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setViewport('mobile')}
            aria-label="Mobile viewport"
            className={`rounded-md p-1.5 transition ${
              viewport === 'mobile'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Smartphone className="h-4 w-4" />
          </button>
        </div>

        <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
          Isolated CSP Sandbox · {viewport} ({VIEWPORT_WIDTHS[viewport]})
        </span>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setConsoleOpen((open) => !open)}
            aria-label="Toggle preview console"
            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium transition ${
              consoleOpen
                ? 'bg-slate-800 text-white'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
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
                className={`rounded px-1.5 py-0.2 text-[10px] ${
                  errorCount > 0
                    ? 'bg-red-500/20 text-red-300'
                    : 'bg-slate-700 text-slate-200'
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
            className="rounded-md p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            <RotateCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex flex-1 justify-center overflow-auto bg-slate-950 p-3">
        <iframe
          ref={iframeRef}
          key={reloadKey}
          title={title}
          srcDoc={srcDoc}
          sandbox="allow-scripts"
          referrerPolicy="no-referrer"
          style={{ width: VIEWPORT_WIDTHS[viewport] }}
          className="h-full min-h-[480px] rounded-lg border border-slate-800 bg-white transition-all duration-200"
        />
      </div>

      {consoleOpen && (
        <div className="border-t border-slate-800 bg-slate-950">
          <div className="flex items-center justify-between border-b border-slate-800/80 px-3 py-1.5">
            <span className="text-xs font-medium text-slate-400">
              Preview Runtime Console
            </span>
            <button
              type="button"
              onClick={() => setLogs([])}
              aria-label="Clear console"
              className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <Trash2 className="h-3 w-3" />
              Clear
            </button>
          </div>
          <div className="max-h-36 overflow-auto p-2 font-mono text-xs">
            {logs.length === 0 ? (
              <p className="px-1 py-2 text-slate-500">No console output yet.</p>
            ) : (
              logs.map((entry) => (
                <div
                  key={entry.id}
                  className={`rounded px-2 py-1 ${
                    entry.level === 'error'
                      ? 'bg-red-500/10 text-red-300'
                      : entry.level === 'warn'
                        ? 'bg-amber-500/10 text-amber-300'
                        : 'text-slate-300'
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
        </div>
      )}
    </div>
  );
}