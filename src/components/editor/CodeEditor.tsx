import Editor, { type BeforeMount } from '@monaco-editor/react';
import { motion } from 'framer-motion';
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
  html: { label: 'index.html', language: 'html', dotClass: 'bg-[#d47a52]' },
  css: { label: 'styles.css', language: 'css', dotClass: 'bg-[#74927b]' },
  js: {
    label: 'script.js',
    language: 'javascript',
    dotClass: 'bg-[#c8a86b]',
  },
};

const handleEditorWillMount: BeforeMount = (monaco) => {
  monaco.editor.defineTheme('pixelforge-basalt', {
    base: 'vs-dark',
    inherit: true,
    rules: [],
    colors: {
      'editor.background': '#141311',
      'editor.lineHighlightBackground': '#1e1c19',
      'editorLineNumber.foreground': '#686159',
      'editorLineNumber.activeForeground': '#c96b43',
      'editor.selectionBackground': '#c96b4338',
      'editorCursor.foreground': '#d87a52',
      'editorGutter.background': '#141311',
    },
  });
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
    <div className="glass-panel flex h-full flex-col overflow-hidden rounded-2xl">
      <div className="flex items-center justify-between border-b border-white/[0.08] bg-black/25 px-3 py-2">
        <div className="flex items-center gap-1">
          <FileCode2
            className="mr-1.5 h-4 w-4 text-[var(--accent-clay)]"
            strokeWidth={1.8}
          />
          {(Object.keys(FILE_META) as EditorFileKey[]).map((key) => {
            const isActive = activeFile === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => onSelectFile(key)}
                className="relative inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors"
              >
                {isActive && (
                  <motion.span
                    layoutId="editor-file-tab"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    className="absolute inset-0 rounded-lg border border-white/10 bg-white/[0.08]"
                  />
                )}
                <span
                  className={`relative z-10 h-1.5 w-1.5 rounded-full ${FILE_META[key].dotClass}`}
                />
                <span
                  className={`font-mono-code relative z-10 ${
                    isActive
                      ? 'text-[var(--text-ivory)]'
                      : 'text-[var(--text-stone)] hover:text-[var(--text-ivory)]'
                  }`}
                >
                  {FILE_META[key].label}
                </span>
              </button>
            );
          })}
        </div>

        {readOnly && (
          <span className="rounded-full border border-[var(--accent-clay)]/40 bg-[var(--accent-clay)]/15 px-2.5 py-0.5 text-[11px] font-medium text-[var(--accent-clay-hover)]">
            Previewing AI Patch
          </span>
        )}
      </div>

      <div className="min-h-[420px] flex-1 bg-[#141311]">
        <Editor
          height="100%"
          language={meta.language}
          theme="pixelforge-basalt"
          beforeMount={handleEditorWillMount}
          value={value}
          onChange={(nextValue) => onChange(activeFile, nextValue ?? '')}
          loading={
            <div className="flex h-full items-center justify-center bg-[#141311] text-[var(--text-stone)]">
              <Loader2 className="h-5 w-5 animate-spin text-[var(--accent-clay)]" />
            </div>
          }
          options={{
            readOnly,
            minimap: { enabled: false },
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: 13,
            lineNumbers: 'on',
            wordWrap: 'on',
            tabSize: 2,
            automaticLayout: true,
            scrollBeyondLastLine: false,
            padding: { top: 14, bottom: 14 },
          }}
        />
      </div>
    </div>
  );
}