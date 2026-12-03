import Editor from '@monaco-editor/react';
import { FileCode2, Loader2 } from 'lucide-react';

export type EditorFileKey = 'html' | 'css' | 'js';

interface CodeEditorProps {
  activeFile: EditorFileKey;
  onSelectFile: (file: EditorFileKey) => void;
  html: string;
  css: string;
  js: string;
  onChange: (file: EditorFileKey, value: string) => void;
  readOnly?: boolean;
}

const FILE_META: Record<
  EditorFileKey,
  { label: string; language: string; dotClass: string }
> = {
  html: { label: 'index.html', language: 'html', dotClass: 'bg-orange-400' },
  css: { label: 'styles.css', language: 'css', dotClass: 'bg-sky-400' },
  js: {
    label: 'script.js',
    language: 'javascript',
    dotClass: 'bg-amber-400',
  },
};

export function CodeEditor({
  activeFile,
  onSelectFile,
  html,
  css,
  js,
  onChange,
  readOnly = false,
}: CodeEditorProps) {
  const value =
    activeFile === 'html' ? html : activeFile === 'css' ? css : js;
  const meta = FILE_META[activeFile];

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/70 px-3 py-2">
        <div className="flex items-center gap-1">
          <FileCode2 className="mr-1.5 h-4 w-4 text-indigo-400" />
          {(Object.keys(FILE_META) as EditorFileKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => onSelectFile(key)}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition ${
                activeFile === key
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${FILE_META[key].dotClass}`}
              />
              {FILE_META[key].label}
            </button>
          ))}
        </div>

        {readOnly && (
          <span className="rounded bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium text-amber-300">
            Previewing AI Patch
          </span>
        )}
      </div>

      <div className="min-h-[420px] flex-1">
        <Editor
          height="100%"
          language={meta.language}
          theme="vs-dark"
          value={value}
          onChange={(nextValue) => onChange(activeFile, nextValue ?? '')}
          loading={
            <div className="flex h-full items-center justify-center bg-slate-950 text-slate-400">
              <Loader2 className="h-5 w-5 animate-spin text-indigo-400" />
            </div>
          }
          options={{
            readOnly,
            minimap: { enabled: false },
            fontSize: 13,
            lineNumbers: 'on',
            wordWrap: 'on',
            tabSize: 2,
            automaticLayout: true,
            scrollBeyondLastLine: false,
            padding: { top: 12, bottom: 12 },
          }}
        />
      </div>
    </div>
  );
}