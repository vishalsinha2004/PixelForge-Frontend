import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AnimatePresence, motion } from 'framer-motion';
import { Image, Layers, Loader2, Type, Wand2 } from 'lucide-react';
import { toast } from 'sonner';
import { ScreenshotUpload } from '../components/generation/ScreenshotUpload';
import { Navbar } from '../components/layout/Navbar';
import { generationApi } from '../services/generation';

type GenerationMode = 'description' | 'screenshot';

const CATEGORIES = [
  'SaaS / Startup',
  'Portfolio',
  'E-Commerce',
  'Agency',
  'Restaurant / Cafe',
  'Blog / Editorial',
  'Event / Conference',
];

const STYLES = [
  'Modern Minimal',
  'Dark Cybernetic',
  'Glassmorphism',
  'Editorial Luxury',
  'Corporate Clean',
  'Neo-Brutalist',
];

const EXAMPLE_PROMPTS = [
  {
    label: 'SaaS Analytics',
    prompt:
      'Create a modern SaaS landing page for an AI analytics platform with a hero section, interactive pricing toggle, feature grid, testimonials, and contact form.',
  },
  {
    label: 'Minimalist Fashion',
    prompt:
      'Build a minimalist fashion e-commerce homepage with a responsive navbar, filterable product cards, lookbook section, and newsletter signup.',
  },
  {
    label: 'Developer Portfolio',
    prompt:
      'Design a dark developer portfolio with a hero section, project showcase cards with modal details, skills grid, and validated contact form.',
  },
];

export function GeneratePage() {
  const navigate = useNavigate();

  const [mode, setMode] = useState<GenerationMode>('description');
  const [projectName, setProjectName] = useState('');
  const [generating, setGenerating] = useState(false);

  // Description mode state
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('SaaS / Startup');
  const [style, setStyle] = useState('Modern Minimal');
  const [primaryColor, setPrimaryColor] = useState('#c96b43');
  const [secondaryColor, setSecondaryColor] = useState('#121110');
  const [responsive, setResponsive] = useState(true);
  const [additionalRequirements, setAdditionalRequirements] = useState('');

  // Screenshot mode state
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);
  const [screenshotInstructions, setScreenshotInstructions] = useState('');

  const extractErrorMessage = (error: unknown, fallback: string): string => {
    if (axios.isAxiosError(error)) {
      const detail = error.response?.data?.detail;
      if (typeof detail === 'string') return detail;
    }
    return fallback;
  };

  const handleDescriptionSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (description.trim().length < 10) {
      toast.error('Please enter a description of at least 10 characters.');
      return;
    }

    setGenerating(true);
    try {
      const project = await generationApi.generateFromDescription({
        project_name: projectName.trim() || undefined,
        description: description.trim(),
        category,
        style,
        primary_color: primaryColor,
        secondary_color: secondaryColor,
        responsive,
        additional_requirements: additionalRequirements.trim() || undefined,
      });

      toast.success(`Generated "${project.name}"!`);
      navigate(`/editor/${project.id}`);
    } catch (error) {
      toast.error(
        extractErrorMessage(error, 'Website generation failed. Please try again.')
      );
    } finally {
      setGenerating(false);
    }
  };

  const handleScreenshotSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!screenshotFile) {
      toast.error('Please upload a website screenshot first.');
      return;
    }

    setGenerating(true);
    try {
      const project = await generationApi.generateFromScreenshot({
        screenshot: screenshotFile,
        project_name: projectName.trim() || undefined,
        additional_instructions: screenshotInstructions.trim() || undefined,
      });

      toast.success(`Generated "${project.name}" from screenshot!`);
      navigate(`/editor/${project.id}`);
    } catch (error) {
      toast.error(
        extractErrorMessage(
          error,
          'Screenshot-to-website generation failed. Please try again.'
        )
      );
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="min-h-screen text-[var(--text-ivory)]">
      <Navbar />

      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="flex items-center gap-2 text-[var(--accent-clay)]">
          <Layers className="h-4 w-4" strokeWidth={1.8} />
          <span className="font-mono-code text-[11px] font-medium uppercase tracking-[0.16em]">
            Site Generator
          </span>
        </div>

        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--text-ivory)]">
          Create a new website
        </h1>
        <p className="mt-1.5 text-sm text-[var(--text-stone)]">
          Generate clean, editable HTML5, CSS3, and Vanilla JavaScript from a
          natural-language prompt or a UI screenshot.
        </p>

        {/* Frosted Mode Switcher */}
        <div className="mt-6 inline-flex rounded-xl border border-white/10 bg-white/[0.03] p-1 backdrop-blur-md">
          <button
            type="button"
            disabled={generating}
            onClick={() => setMode('description')}
            className="relative inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors"
          >
            {mode === 'description' && (
              <motion.span
                layoutId="generate-mode-pill"
                transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                className="absolute inset-0 rounded-lg bg-[var(--accent-clay)] shadow-sm"
              />
            )}
            <Type
              className={`relative z-10 h-4 w-4 ${
                mode === 'description'
                  ? 'text-white'
                  : 'text-[var(--text-stone)]'
              }`}
            />
            <span
              className={`relative z-10 ${
                mode === 'description'
                  ? 'text-white'
                  : 'text-[var(--text-stone)] hover:text-[var(--text-ivory)]'
              }`}
            >
              From Description
            </span>
          </button>

          <button
            type="button"
            disabled={generating}
            onClick={() => setMode('screenshot')}
            className="relative inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors"
          >
            {mode === 'screenshot' && (
              <motion.span
                layoutId="generate-mode-pill"
                transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                className="absolute inset-0 rounded-lg bg-[var(--accent-clay)] shadow-sm"
              />
            )}
            <Image
              className={`relative z-10 h-4 w-4 ${
                mode === 'screenshot'
                  ? 'text-white'
                  : 'text-[var(--text-stone)]'
              }`}
            />
            <span
              className={`relative z-10 ${
                mode === 'screenshot'
                  ? 'text-white'
                  : 'text-[var(--text-stone)] hover:text-[var(--text-ivory)]'
              }`}
            >
              From Screenshot
            </span>
          </button>
        </div>

        <AnimatePresence mode="wait">
          {mode === 'description' ? (
            <motion.div
              key="description-mode"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="mt-6 flex flex-wrap items-center gap-2">
                <span className="font-mono-code mr-1 text-[11px] uppercase tracking-wider text-[var(--text-stone)]/75">
                  Presets:
                </span>
                {EXAMPLE_PROMPTS.map((sample) => (
                  <button
                    key={sample.label}
                    type="button"
                    disabled={generating}
                    onClick={() => setDescription(sample.prompt)}
                    className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-[var(--text-stone)] backdrop-blur-sm transition hover:border-[var(--accent-clay)]/50 hover:bg-white/[0.07] hover:text-[var(--text-ivory)]"
                  >
                    {sample.label}
                  </button>
                ))}
              </div>

              <form
                onSubmit={handleDescriptionSubmit}
                className="glass-panel mt-5 space-y-6 rounded-2xl p-6 sm:p-7"
              >
                <div>
                  <label className="block text-xs font-medium tracking-wide text-[var(--text-stone)]">
                    Project name{' '}
                    <span className="font-normal opacity-65">(optional)</span>
                  </label>
                  <input
                    type="text"
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    placeholder="Leave blank to let AI name it"
                    className="glass-input mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium tracking-wide text-[var(--text-stone)]">
                    Website description *
                  </label>
                  <textarea
                    required
                    rows={5}
                    minLength={10}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe the sections, content, layout, and interactive features you want..."
                    className="glass-input mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-sm leading-relaxed"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium tracking-wide text-[var(--text-stone)]">
                      Category
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="glass-input mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-sm"
                    >
                      {CATEGORIES.map((item) => (
                        <option
                          key={item}
                          value={item}
                          className="bg-[#181614] text-[#f2eee7]"
                        >
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium tracking-wide text-[var(--text-stone)]">
                      Visual style
                    </label>
                    <select
                      value={style}
                      onChange={(e) => setStyle(e.target.value)}
                      className="glass-input mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-sm"
                    >
                      {STYLES.map((item) => (
                        <option
                          key={item}
                          value={item}
                          className="bg-[#181614] text-[#f2eee7]"
                        >
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-medium tracking-wide text-[var(--text-stone)]">
                      Primary color
                    </label>
                    <div className="glass-input mt-1.5 flex items-center gap-2.5 rounded-xl px-3 py-2">
                      <input
                        type="color"
                        value={primaryColor}
                        onChange={(e) => setPrimaryColor(e.target.value)}
                        className="h-6 w-6 cursor-pointer rounded border-0 bg-transparent"
                      />
                      <span className="font-mono-code text-xs text-[var(--text-ivory)]/90">
                        {primaryColor}
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium tracking-wide text-[var(--text-stone)]">
                      Secondary color
                    </label>
                    <div className="glass-input mt-1.5 flex items-center gap-2.5 rounded-xl px-3 py-2">
                      <input
                        type="color"
                        value={secondaryColor}
                        onChange={(e) => setSecondaryColor(e.target.value)}
                        className="h-6 w-6 cursor-pointer rounded border-0 bg-transparent"
                      />
                      <span className="font-mono-code text-xs text-[var(--text-ivory)]/90">
                        {secondaryColor}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-end pb-2.5">
                    <label className="flex cursor-pointer items-center gap-2.5 text-sm text-[var(--text-ivory)]/90">
                      <input
                        type="checkbox"
                        checked={responsive}
                        onChange={(e) => setResponsive(e.target.checked)}
                        className="h-4 w-4 rounded border-white/20 bg-transparent accent-[var(--accent-clay)]"
                      />
                      <span>Responsive layout</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium tracking-wide text-[var(--text-stone)]">
                    Additional requirements{' '}
                    <span className="font-normal opacity-65">(optional)</span>
                  </label>
                  <textarea
                    rows={2}
                    value={additionalRequirements}
                    onChange={(e) => setAdditionalRequirements(e.target.value)}
                    placeholder="e.g. Include a sticky header, FAQ accordion, and dark/light theme toggle"
                    className="glass-input mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={generating}
                  className="btn-clay flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold shadow-sm"
                >
                  {generating ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>
                        Generating HTML5, CSS3 &amp; Vanilla JS with Gemini...
                      </span>
                    </>
                  ) : (
                    <>
                      <Wand2 className="h-4 w-4" />
                      <span>Generate Website</span>
                    </>
                  )}
                </button>
              </form>
            </motion.div>
          ) : (
            <motion.form
              key="screenshot-mode"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              onSubmit={handleScreenshotSubmit}
              className="glass-panel mt-6 space-y-6 rounded-2xl p-6 sm:p-7"
            >
              <div>
                <label className="block text-xs font-medium tracking-wide text-[var(--text-stone)]">
                  Project name{' '}
                  <span className="font-normal opacity-65">(optional)</span>
                </label>
                <input
                  type="text"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="Leave blank to let AI name it"
                  className="glass-input mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium tracking-wide text-[var(--text-stone)]">
                  Website screenshot *
                </label>
                <ScreenshotUpload
                  file={screenshotFile}
                  onFileChange={setScreenshotFile}
                  disabled={generating}
                />
              </div>

              <div>
                <label className="block text-xs font-medium tracking-wide text-[var(--text-stone)]">
                  Customization instructions{' '}
                  <span className="font-normal opacity-65">(optional)</span>
                </label>
                <textarea
                  rows={3}
                  value={screenshotInstructions}
                  onChange={(e) => setScreenshotInstructions(e.target.value)}
                  placeholder="e.g. Keep the exact layout, but use a darker color palette and make the navbar sticky"
                  className="glass-input mt-1.5 w-full rounded-xl px-3.5 py-2.5 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={generating || !screenshotFile}
                className="btn-clay flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold shadow-sm"
              >
                {generating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>
                      Analyzing screenshot and generating source code...
                    </span>
                  </>
                ) : (
                  <>
                    <Wand2 className="h-4 w-4" />
                    <span>Convert Screenshot to Website</span>
                  </>
                )}
              </button>
            </motion.form>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}