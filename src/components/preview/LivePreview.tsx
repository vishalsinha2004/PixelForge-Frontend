import { useMemo, useState } from 'react';
import { Monitor, RotateCw, Smartphone, Tablet } from 'lucide-react';
import { buildPreviewDocument } from '../../utils/previewBuilder';

type Viewport = 'desktop' | 'tablet' | 'mobile';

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

  const srcDoc = useMemo(
    () => buildPreviewDocument(html, css, js),
    [html, css, js]
  );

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

        <span className="text-xs text-slate-400">
          Isolated Sandbox · {viewport} ({VIEWPORT_WIDTHS[viewport]})
        </span>

        <button
          type="button"
          onClick={() => setReloadKey((k) => k + 1)}
          aria-label="Reload preview"
          className="rounded-md p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
        >
          <RotateCw className="h-4 w-4" />
        </button>
      </div>

      <div className="flex flex-1 justify-center overflow-auto bg-slate-950 p-3">
        <iframe
          key={reloadKey}
          title={title}
          srcDoc={srcDoc}
          sandbox="allow-scripts"
          referrerPolicy="no-referrer"
          style={{ width: VIEWPORT_WIDTHS[viewport] }}
          className="h-full min-h-[520px] rounded-lg border border-slate-800 bg-white transition-all duration-200"
        />
      </div>
    </div>
  );
}