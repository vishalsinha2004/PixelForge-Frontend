import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Image, Loader2, Sparkles, Type, Wand2 } from 'lucide-react';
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
  'Create a modern SaaS landing page for an AI analytics platform with a hero section, interactive pricing toggle, feature grid, testimonials, and contact form.',
  'Build a minimalist fashion e-commerce homepage with a responsive navbar, filterable product cards, lookbook section, and newsletter signup.',
  'Design a dark developer portfolio with a hero section, project showcase cards with modal details, skills grid, and validated contact form.',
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
  const [primaryColor, setPrimaryColor] = useState('#6366f1');
  const [secondaryColor, setSecondaryColor] = useState('#0f172a');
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

  const handleDescriptionSubmit = async (e: React.FormEvent) => {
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

  const handleScreenshotSubmit = async (e: React.FormEvent) => {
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
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <div className="flex items-center gap-2 text-indigo-400">
          <Sparkles className="h-5 w-5" />
          <span className="text-xs font-semibold tracking-wider uppercase">
            AI Website Generator
          </span>
        </div>
        <h1 className="mt-2 text-3xl font-bold text-white">
          Create a new website
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Generate clean, editable HTML5, CSS3, and Vanilla JavaScript from a
          natural-language prompt or a UI screenshot.
        </p>

        {/* Mode Switcher */}
        <div className="mt-6 inline-flex rounded-xl border border-slate-800 bg-slate-900 p-1">
          <button
            type="button"
            disabled={generating}
            onClick={() => setMode('description')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
              mode === 'description'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Type className="h-4 w-4" />
            From Description
          </button>
          <button
            type="button"
            disabled={generating}
            onClick={() => setMode('screenshot')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
              mode === 'screenshot'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Image className="h-4 w-4" />
            From Screenshot
          </button>
        </div>

        {mode === 'description' ? (
          <>
            <div className="mt-6 flex flex-wrap gap-2">
              {EXAMPLE_PROMPTS.map((sample, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={generating}
                  onClick={() => setDescription(sample)}
                  className="rounded-full border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs text-slate-300 transition hover:border-indigo-500/50 hover:text-white"
                >
                  Example {idx + 1}
                </button>
              ))}
            </div>

            <form
              onSubmit={handleDescriptionSubmit}
              className="mt-6 space-y-6 rounded-2xl border border-slate-800 bg-slate-900/60 p-6"
            >
              <div>
                <label className="block text-sm font-medium text-slate-200">
                  Project name{' '}
                  <span className="font-normal text-slate-500">(optional)</span>
                </label>
                <input
                  type="text"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="Leave blank to let AI name it"
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-200">
                  Website description *
                </label>
                <textarea
                  required
                  rows={5}
                  minLength={10}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the sections, content, layout, and interactive features you want..."
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-slate-200">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  >
                    {CATEGORIES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-200">
                    Visual style
                  </label>
                  <select
                    value={style}
                    onChange={(e) => setStyle(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  >
                    {STYLES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-sm font-medium text-slate-200">
                    Primary color
                  </label>
                  <div className="mt-1.5 flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5">
                    <input
                      type="color"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="h-7 w-7 cursor-pointer rounded border-0 bg-transparent"
                    />
                    <span className="font-mono text-xs text-slate-300">
                      {primaryColor}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-200">
                    Secondary color
                  </label>
                  <div className="mt-1.5 flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5">
                    <input
                      type="color"
                      value={secondaryColor}
                      onChange={(e) => setSecondaryColor(e.target.value)}
                      className="h-7 w-7 cursor-pointer rounded border-0 bg-transparent"
                    />
                    <span className="font-mono text-xs text-slate-300">
                      {secondaryColor}
                    </span>
                  </div>
                </div>

                <div className="flex items-end pb-2">
                  <label className="flex cursor-pointer items-center gap-2.5 text-sm text-slate-200">
                    <input
                      type="checkbox"
                      checked={responsive}
                      onChange={(e) => setResponsive(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-700 bg-slate-950 accent-indigo-600"
                    />
                    Responsive layout
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-200">
                  Additional requirements{' '}
                  <span className="font-normal text-slate-500">(optional)</span>
                </label>
                <textarea
                  rows={2}
                  value={additionalRequirements}
                  onChange={(e) => setAdditionalRequirements(e.target.value)}
                  placeholder="e.g. Include a sticky header, FAQ accordion, and dark/light theme toggle"
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={generating}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {generating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Generating HTML5, CSS3 & Vanilla JS with Gemini...
                  </>
                ) : (
                  <>
                    <Wand2 className="h-4 w-4" />
                    Generate Website
                  </>
                )}
              </button>
            </form>
          </>
        ) : (
          <form
            onSubmit={handleScreenshotSubmit}
            className="mt-6 space-y-6 rounded-2xl border border-slate-800 bg-slate-900/60 p-6"
          >
            <div>
              <label className="block text-sm font-medium text-slate-200">
                Project name{' '}
                <span className="font-normal text-slate-500">(optional)</span>
              </label>
              <input
                type="text"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="Leave blank to let AI name it"
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-200">
                Website screenshot *
              </label>
              <ScreenshotUpload
                file={screenshotFile}
                onFileChange={setScreenshotFile}
                disabled={generating}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-200">
                Customization instructions{' '}
                <span className="font-normal text-slate-500">(optional)</span>
              </label>
              <textarea
                rows={3}
                value={screenshotInstructions}
                onChange={(e) => setScreenshotInstructions(e.target.value)}
                placeholder="e.g. Keep the exact layout, but use a darker color palette and make the navbar sticky"
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={generating || !screenshotFile}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {generating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analyzing screenshot and generating source code...
                </>
              ) : (
                <>
                  <Wand2 className="h-4 w-4" />
                  Convert Screenshot to Website
                </>
              )}
            </button>
          </form>
        )}
      </main>
    </div>
  );
}