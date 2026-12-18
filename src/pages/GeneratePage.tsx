import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  Image,
  Layers,
  LayoutDashboard,
  Loader2,
  SlidersHorizontal,
  Type,
  Wand2,
} from 'lucide-react';
import { toast } from 'sonner';
import { ScreenshotUpload } from '../components/generation/ScreenshotUpload';
import { Navbar } from '../components/layout/Navbar';
import { generationApi } from '../services/generation';

type GenerationMode = 'screenshot' | 'description';

const GENERATION_MODES: {
  id: GenerationMode;
  label: string;
  shortDesc: string;
  badge?: string;
  icon: typeof Image;
}[] = [
  {
    id: 'screenshot',
    label: 'From Screenshot',
    shortDesc: 'Upload a UI screenshot or wireframe to recreate its code',
    badge: 'Core Feature',
    icon: Image,
  },
  {
    id: 'description',
    label: 'From Description',
    shortDesc: 'Describe your layout, sections, and style in plain English',
    icon: Type,
  },
];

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

  // Top Option Dropdown state (From Screenshot first by default)
  const [mode, setMode] = useState<GenerationMode>('screenshot');
  const [modeMenuOpen, setModeMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const [projectName, setProjectName] = useState('');
  const [generating, setGenerating] = useState(false);
  const [optionsOpen, setOptionsOpen] = useState(false);

  // Screenshot mode state
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);

  // Description & Design Settings state
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('SaaS / Startup');
  const [style, setStyle] = useState('Modern Minimal');
  const [primaryColor, setPrimaryColor] = useState('#ffffff');
  const [secondaryColor, setSecondaryColor] = useState('#000000');
  const [responsive, setResponsive] = useState(true);
  const [additionalRequirements, setAdditionalRequirements] = useState('');
  const [styleCustomized, setStyleCustomized] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  // Close mode dropdown on outside click or Escape key
  useEffect(() => {
    if (!modeMenuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setModeMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setModeMenuOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [modeMenuOpen]);

  const activeModeOption =
    GENERATION_MODES.find((item) => item.id === mode) ?? GENERATION_MODES[0];
  const ActiveModeIcon = activeModeOption.icon;

  const hasScreenshot = Boolean(screenshotFile);
  const hasDescription = description.trim().length >= 10;
  const canSubmit = mode === 'screenshot' ? hasScreenshot : hasDescription;

  const extractErrorMessage = (error: unknown, fallback: string): string => {
    if (axios.isAxiosError(error)) {
      const detail = error.response?.data?.detail;
      if (typeof detail === 'string') return detail;
    }
    return fallback;
  };

  const buildCombinedScreenshotInstructions = (): string | undefined => {
    const parts: string[] = [];

    if (description.trim()) {
      parts.push(description.trim());
    }

    if (styleCustomized) {
      parts.push(
        `Design preferences: Category "${category}", Visual Style "${style}", Primary color ${primaryColor}, Secondary color ${secondaryColor}, Responsive layout: ${responsive ? 'Yes' : 'No'}.`
      );
    }

    if (additionalRequirements.trim()) {
      parts.push(`Additional requirements: ${additionalRequirements.trim()}`);
    }

    return parts.length > 0 ? parts.join('\n\n') : undefined;
  };

  const handleSelectMode = (nextMode: GenerationMode) => {
    setMode(nextMode);
    setModeMenuOpen(false);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (mode === 'screenshot') {
      if (!screenshotFile) {
        toast.error('Please upload a website screenshot first.');
        return;
      }

      setGenerating(true);
      try {
        const project = await generationApi.generateFromScreenshot({
          screenshot: screenshotFile,
          project_name: projectName.trim() || undefined,
          additional_instructions: buildCombinedScreenshotInstructions(),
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
      return;
    }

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

  const submitButtonLabel =
    mode === 'screenshot'
      ? description.trim()
        ? 'Build from Screenshot & Notes'
        : 'Convert Screenshot to Site'
      : 'Generate Website';

  return (
    <div className="relative min-h-screen overflow-x-clip bg-black text-[#e7e9ea]">
      {/* Monochrome ambient light wash for frosted-glass refraction */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div className="absolute -left-24 -top-24 h-[460px] w-[460px] rounded-full bg-white/[0.11] blur-[130px]" />
        <div className="absolute right-[-5rem] top-1/4 h-[400px] w-[400px] rounded-full bg-white/[0.08] blur-[140px]" />
        <div className="absolute bottom-[-8rem] left-1/3 h-[380px] w-[380px] rounded-full bg-neutral-200/[0.07] blur-[130px]" />
      </div>

      <Navbar />

      <main className="relative z-10 mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 sm:py-10">
        {/* Section 1 (Anchored Header — Identical Layout & Switcher to DashboardPage) */}
        <section className="relative overflow-hidden rounded-3xl border border-white/80 bg-white/[0.88] px-6 py-5 text-black shadow-[0_20px_56px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,1)] backdrop-blur-2xl sm:px-8 sm:py-6">
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-black/[0.06] blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 left-1/3 h-48 w-48 rounded-full bg-white blur-3xl" />

          <div className="relative flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div className="flex items-start gap-4">
              <span className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-black text-white shadow-md">
                <Layers className="h-5 w-5" strokeWidth={1.8} />
              </span>
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-black/[0.12] bg-black/[0.05] px-3 py-0.5 backdrop-blur-md">
                  <span className="h-1.5 w-1.5 rounded-full bg-black" />
                  <span className="font-mono-code text-[10px] font-medium uppercase tracking-[0.16em] text-neutral-700">
                    Site Generator · Studio Workspace
                  </span>
                </div>
                <h1 className="mt-2 text-2xl font-bold tracking-tight text-black sm:text-3xl">
                  AI Website Studio
                </h1>
                <p className="mt-1 text-sm text-neutral-600">
                  Turn any UI screenshot into clean HTML5, CSS3 &amp; Vanilla
                  JS, or describe your site from scratch.
                </p>
              </div>
            </div>

            {/* Unified Page Switcher (Exact Position & Size Across Both Pages) */}
            <div className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full border border-black/15 bg-black/[0.06] p-1.5 backdrop-blur-xl">
              <Link
                to="/dashboard"
                className="relative inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-neutral-700 transition hover:bg-white/80 hover:text-black"
              >
                <LayoutDashboard className="h-4 w-4" strokeWidth={1.8} />
                <span>Dashboard</span>
              </Link>

              <span
                aria-current="page"
                className="relative inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-white"
              >
                <motion.span
                  layoutId="workspace-nav-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-full bg-black shadow-[0_8px_20px_rgba(0,0,0,0.25)]"
                />
                <Wand2 className="relative z-10 h-4 w-4" strokeWidth={1.9} />
                <span className="relative z-10">Generate AI Site</span>
              </span>
            </div>
          </div>
        </section>

        {/* Smoothly Animated Workspace Body */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-6"
        >
          {/* Section 2 (70% Black Glass + Crisp White Dropdown Trigger): Generation Option Bar */}
          <section className="relative z-20 flex flex-col justify-between gap-4 rounded-2xl border border-white/[0.14] bg-black/60 px-5 py-4 shadow-[0_12px_36px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-2xl sm:flex-row sm:items-center sm:px-6">
            <div>
              <span className="font-mono-code text-[10px] font-medium uppercase tracking-[0.16em] text-neutral-400">
                Generation Option
              </span>
              <p className="mt-0.5 text-sm text-white/90">
                Choose how you want to create your website.
              </p>
            </div>

            <div ref={dropdownRef} className="relative w-full sm:w-80">
              <button
                ref={triggerRef}
                type="button"
                disabled={generating}
                aria-haspopup="listbox"
                aria-expanded={modeMenuOpen}
                onClick={() => setModeMenuOpen((open) => !open)}
                className={`flex w-full items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition backdrop-blur-xl disabled:cursor-not-allowed disabled:opacity-55 ${
                  modeMenuOpen
                    ? 'border-white bg-white text-black shadow-[0_0_0_3px_rgba(255,255,255,0.25)]'
                    : 'border-white/80 bg-white/[0.92] text-black hover:bg-white'
                }`}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-black text-white">
                    <ActiveModeIcon className="h-4 w-4" strokeWidth={1.8} />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-bold text-black">
                        {activeModeOption.label}
                      </span>
                      {activeModeOption.badge && (
                        <span className="font-mono-code hidden rounded-full bg-black px-2 py-0.5 text-[9px] font-medium uppercase tracking-wider text-white sm:inline">
                          {activeModeOption.badge}
                        </span>
                      )}
                    </div>
                    <p className="truncate text-[11px] text-neutral-600">
                      {activeModeOption.shortDesc}
                    </p>
                  </div>
                </div>

                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-neutral-700 transition-transform duration-200 ${
                    modeMenuOpen ? 'rotate-180 text-black' : ''
                  }`}
                />
              </button>

              <AnimatePresence>
                {modeMenuOpen && (
                  <motion.div
                    role="listbox"
                    aria-label="Generation mode options"
                    initial={{ opacity: 0, y: -6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.98 }}
                    transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute right-0 mt-2 w-full overflow-hidden rounded-2xl border border-white/[0.18] bg-[#0a0a0a]/95 p-1.5 shadow-[0_24px_56px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-2xl"
                  >
                    {GENERATION_MODES.map((option, index) => {
                      const OptionIcon = option.icon;
                      const isSelected = mode === option.id;

                      return (
                        <button
                          key={option.id}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          onClick={() => handleSelectMode(option.id)}
                          className={`flex w-full items-start justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                            isSelected
                              ? 'border border-white/30 bg-white/[0.1]'
                              : 'border border-transparent hover:bg-white/[0.06]'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <span
                              className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border ${
                                isSelected
                                  ? 'border-white bg-white text-black'
                                  : 'border-white/[0.12] bg-white/[0.05] text-neutral-300'
                              }`}
                            >
                              <OptionIcon
                                className="h-4 w-4"
                                strokeWidth={1.8}
                              />
                            </span>

                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono-code text-[10px] text-neutral-400">
                                  0{index + 1}
                                </span>
                                <span className="text-sm font-semibold text-white">
                                  {option.label}
                                </span>
                                {option.badge && (
                                  <span className="font-mono-code rounded-full border border-white/25 bg-white/10 px-2 py-0.5 text-[9px] uppercase tracking-wider text-white">
                                    {option.badge}
                                  </span>
                                )}
                              </div>
                              <p className="mt-0.5 text-xs leading-relaxed text-neutral-400">
                                {option.shortDesc}
                              </p>
                            </div>
                          </div>

                          {isSelected && (
                            <Check
                              className="mt-1 h-4 w-4 shrink-0 text-white"
                              strokeWidth={2.4}
                            />
                          )}
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </section>

          {/* Section 3 (70% Black Glass + Crisp White Accents): Main Studio Canvas */}
          <form
            onSubmit={handleSubmit}
            className="relative overflow-hidden rounded-3xl border border-white/[0.14] bg-black/55 shadow-[0_18px_52px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.1)] backdrop-blur-2xl"
          >
            <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-white/[0.06] blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-white/[0.05] blur-3xl" />

            <AnimatePresence mode="wait">
              {mode === 'screenshot' ? (
                <motion.div
                  key="screenshot-stage"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                >
                  {/* OPTION 1: From Screenshot */}
                  <section className="relative p-6 sm:p-7">
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3.5">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white text-black shadow-md">
                          <Image className="h-5 w-5" strokeWidth={1.8} />
                        </span>
                        <div>
                          <div className="flex flex-wrap items-center gap-2.5">
                            <h2 className="text-base font-bold tracking-tight text-white sm:text-lg">
                              From Screenshot
                            </h2>
                            <span className="font-mono-code rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-black">
                              Core Feature
                            </span>
                          </div>
                          <p className="mt-0.5 text-sm text-neutral-400">
                            Drop a webpage screenshot, Figma export, or
                            wireframe to recreate its layout and styling
                            automatically.
                          </p>
                        </div>
                      </div>

                      {hasScreenshot ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-black shadow-sm">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Screenshot Ready</span>
                        </span>
                      ) : (
                        <span className="font-mono-code rounded-full border border-white/[0.14] bg-white/[0.06] px-3 py-1 text-[11px] uppercase tracking-wider text-neutral-300">
                          PNG · JPG · WebP
                        </span>
                      )}
                    </div>

                    <ScreenshotUpload
                      file={screenshotFile}
                      onFileChange={setScreenshotFile}
                      disabled={generating}
                    />
                  </section>

                  {/* Optional Customization Dock for Screenshot */}
                  <section className="relative border-t border-white/[0.12] bg-white/[0.025] p-6 sm:p-7">
                    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <input
                        type="text"
                        value={projectName}
                        onChange={(e) => setProjectName(e.target.value)}
                        disabled={generating}
                        placeholder="Project name (optional)"
                        className="w-full rounded-xl border border-white/[0.14] bg-white/[0.06] px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-400 backdrop-blur-md transition focus:border-white/70 focus:bg-white/[0.1] focus:outline-none focus:ring-2 focus:ring-white/20 sm:max-w-xs"
                      />
                      <span className="font-mono-code rounded-full border border-white/[0.12] bg-white/[0.05] px-3 py-1 text-[11px] text-neutral-300">
                        Optional customization notes
                      </span>
                    </div>

                    <div className="rounded-2xl border border-white/[0.14] bg-black/55 p-4 shadow-inner backdrop-blur-xl transition-colors focus-within:border-white/60">
                      <textarea
                        rows={3}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        disabled={generating}
                        placeholder='Optional: Tell PixelForge what to tweak in your screenshot (e.g. "Switch to a minimal black & white palette, make navbar sticky, and replace hero text")...'
                        className="w-full resize-none bg-transparent px-1 py-1 text-sm leading-relaxed text-white placeholder:text-neutral-500 focus:outline-none"
                      />

                      {/* Collapsible Style Overrides */}
                      <AnimatePresence initial={false}>
                        {optionsOpen && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{
                              duration: 0.22,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            className="overflow-hidden"
                          >
                            <div className="mt-3 space-y-4 border-t border-white/[0.1] pt-4">
                              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                <div>
                                  <label className="block text-xs font-medium text-neutral-300">
                                    Category
                                  </label>
                                  <select
                                    value={category}
                                    disabled={generating}
                                    onChange={(e) => {
                                      setCategory(e.target.value);
                                      setStyleCustomized(true);
                                    }}
                                    className="mt-1.5 w-full rounded-xl border border-white/[0.14] bg-white/[0.06] px-3 py-2 text-sm text-white backdrop-blur-md transition focus:border-white/70 focus:outline-none focus:ring-2 focus:ring-white/20"
                                  >
                                    {CATEGORIES.map((item) => (
                                      <option
                                        key={item}
                                        value={item}
                                        className="bg-[#0a0a0a] text-white"
                                      >
                                        {item}
                                      </option>
                                    ))}
                                  </select>
                                </div>

                                <div>
                                  <label className="block text-xs font-medium text-neutral-300">
                                    Visual style
                                  </label>
                                  <select
                                    value={style}
                                    disabled={generating}
                                    onChange={(e) => {
                                      setStyle(e.target.value);
                                      setStyleCustomized(true);
                                    }}
                                    className="mt-1.5 w-full rounded-xl border border-white/[0.14] bg-white/[0.06] px-3 py-2 text-sm text-white backdrop-blur-md transition focus:border-white/70 focus:outline-none focus:ring-2 focus:ring-white/20"
                                  >
                                    {STYLES.map((item) => (
                                      <option
                                        key={item}
                                        value={item}
                                        className="bg-[#0a0a0a] text-white"
                                      >
                                        {item}
                                      </option>
                                    ))}
                                  </select>
                                </div>

                                <div>
                                  <label className="block text-xs font-medium text-neutral-300">
                                    Primary &amp; Secondary
                                  </label>
                                  <div className="mt-1.5 flex items-center gap-2">
                                    <label className="flex flex-1 cursor-pointer items-center gap-2 rounded-xl border border-white/[0.14] bg-white/[0.06] px-2.5 py-1.5">
                                      <input
                                        type="color"
                                        value={primaryColor}
                                        disabled={generating}
                                        onChange={(e) => {
                                          setPrimaryColor(e.target.value);
                                          setStyleCustomized(true);
                                        }}
                                        className="h-5 w-5 cursor-pointer rounded border-0 bg-transparent"
                                      />
                                      <span className="font-mono-code text-xs text-neutral-200">
                                        {primaryColor}
                                      </span>
                                    </label>
                                    <label className="flex flex-1 cursor-pointer items-center gap-2 rounded-xl border border-white/[0.14] bg-white/[0.06] px-2.5 py-1.5">
                                      <input
                                        type="color"
                                        value={secondaryColor}
                                        disabled={generating}
                                        onChange={(e) => {
                                          setSecondaryColor(e.target.value);
                                          setStyleCustomized(true);
                                        }}
                                        className="h-5 w-5 cursor-pointer rounded border-0 bg-transparent"
                                      />
                                      <span className="font-mono-code text-xs text-neutral-200">
                                        {secondaryColor}
                                      </span>
                                    </label>
                                  </div>
                                </div>

                                <div className="flex items-end pb-2.5">
                                  <label className="flex cursor-pointer items-center gap-2.5 text-sm text-neutral-200">
                                    <input
                                      type="checkbox"
                                      checked={responsive}
                                      disabled={generating}
                                      onChange={(e) => {
                                        setResponsive(e.target.checked);
                                        setStyleCustomized(true);
                                      }}
                                      className="h-4 w-4 rounded border-white/30 bg-transparent accent-white"
                                    />
                                    <span>Responsive layout</span>
                                  </label>
                                </div>
                              </div>

                              <input
                                type="text"
                                value={additionalRequirements}
                                onChange={(e) =>
                                  setAdditionalRequirements(e.target.value)
                                }
                                disabled={generating}
                                placeholder="Additional requirements (optional — e.g. sticky navbar, FAQ accordion, dark/light toggle)"
                                className="w-full rounded-xl border border-white/[0.14] bg-white/[0.06] px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-400 backdrop-blur-md transition focus:border-white/70 focus:bg-white/[0.1] focus:outline-none focus:ring-2 focus:ring-white/20"
                              />
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Footer Toolbar */}
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.1] pt-3.5">
                        <button
                          type="button"
                          onClick={() => setOptionsOpen((prev) => !prev)}
                          className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
                            optionsOpen || styleCustomized
                              ? 'border-white bg-white text-black'
                              : 'border-white/[0.16] bg-white/[0.06] text-neutral-200 hover:border-white/40 hover:bg-white/[0.12] hover:text-white'
                          }`}
                        >
                          <SlidersHorizontal className="h-3.5 w-3.5" />
                          <span>Style Overrides</span>
                          <ChevronDown
                            className={`h-3.5 w-3.5 transition-transform duration-200 ${
                              optionsOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </button>

                        <button
                          type="submit"
                          disabled={generating || !canSubmit}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black shadow-[0_6px_20px_rgba(255,255,255,0.14)] transition hover:bg-neutral-200 active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto"
                        >
                          {generating ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              <span>Converting screenshot...</span>
                            </>
                          ) : (
                            <>
                              <Wand2 className="h-4 w-4" />
                              <span>{submitButtonLabel}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </section>
                </motion.div>
              ) : (
                <motion.div
                  key="description-stage"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                >
                  {/* OPTION 2: From Description */}
                  <section className="relative p-6 sm:p-7">
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3.5">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white text-black shadow-md">
                          <Type className="h-5 w-5" strokeWidth={1.8} />
                        </span>
                        <div>
                          <h2 className="text-base font-bold tracking-tight text-white sm:text-lg">
                            From Description
                          </h2>
                          <p className="mt-0.5 text-sm text-neutral-400">
                            Describe the layout, sections, and interactions you
                            want Gemini to build.
                          </p>
                        </div>
                      </div>

                      <span
                        className={`font-mono-code rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-wider ${
                          hasDescription
                            ? 'bg-white text-black shadow-sm'
                            : 'border border-white/[0.14] bg-white/[0.06] text-neutral-300'
                        }`}
                      >
                        {hasDescription ? 'Prompt Ready' : 'Min 10 chars'}
                      </span>
                    </div>

                    {/* Project Name + Presets Row */}
                    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <input
                        type="text"
                        value={projectName}
                        onChange={(e) => setProjectName(e.target.value)}
                        disabled={generating}
                        placeholder="Project name (optional)"
                        className="w-full rounded-xl border border-white/[0.14] bg-white/[0.06] px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-400 backdrop-blur-md transition focus:border-white/70 focus:bg-white/[0.1] focus:outline-none focus:ring-2 focus:ring-white/20 sm:max-w-xs"
                      />

                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono-code mr-0.5 text-[11px] uppercase tracking-wider text-neutral-400">
                          Presets:
                        </span>
                        {EXAMPLE_PROMPTS.map((sample) => (
                          <button
                            key={sample.label}
                            type="button"
                            disabled={generating}
                            onClick={() => setDescription(sample.prompt)}
                            className="rounded-full border border-white/[0.16] bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-neutral-200 backdrop-blur-md transition hover:border-white hover:bg-white hover:text-black"
                          >
                            {sample.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Prompt Composer */}
                    <div className="rounded-2xl border border-white/[0.14] bg-black/55 p-4 shadow-inner backdrop-blur-xl transition-colors focus-within:border-white/60">
                      <textarea
                        rows={5}
                        required
                        minLength={10}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        disabled={generating}
                        placeholder="Describe the website you want to generate (sections, content, layout, and interactive features)..."
                        className="w-full resize-none bg-transparent px-1 py-1 text-sm leading-relaxed text-white placeholder:text-neutral-500 focus:outline-none"
                      />

                      {/* Design & Layout Settings */}
                      <div className="mt-4 space-y-4 border-t border-white/[0.1] pt-4">
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                          <div>
                            <label className="block text-xs font-medium text-neutral-300">
                              Category
                            </label>
                            <select
                              value={category}
                              disabled={generating}
                              onChange={(e) => setCategory(e.target.value)}
                              className="mt-1.5 w-full rounded-xl border border-white/[0.14] bg-white/[0.06] px-3 py-2 text-sm text-white backdrop-blur-md transition focus:border-white/70 focus:outline-none focus:ring-2 focus:ring-white/20"
                            >
                              {CATEGORIES.map((item) => (
                                <option
                                  key={item}
                                  value={item}
                                  className="bg-[#0a0a0a] text-white"
                                >
                                  {item}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-medium text-neutral-300">
                              Visual style
                            </label>
                            <select
                              value={style}
                              disabled={generating}
                              onChange={(e) => setStyle(e.target.value)}
                              className="mt-1.5 w-full rounded-xl border border-white/[0.14] bg-white/[0.06] px-3 py-2 text-sm text-white backdrop-blur-md transition focus:border-white/70 focus:outline-none focus:ring-2 focus:ring-white/20"
                            >
                              {STYLES.map((item) => (
                                <option
                                  key={item}
                                  value={item}
                                  className="bg-[#0a0a0a] text-white"
                                >
                                  {item}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="block text-xs font-medium text-neutral-300">
                              Primary &amp; Secondary
                            </label>
                            <div className="mt-1.5 flex items-center gap-2">
                              <label className="flex flex-1 cursor-pointer items-center gap-2 rounded-xl border border-white/[0.14] bg-white/[0.06] px-2.5 py-1.5">
                                <input
                                  type="color"
                                  value={primaryColor}
                                  disabled={generating}
                                  onChange={(e) =>
                                    setPrimaryColor(e.target.value)
                                  }
                                  className="h-5 w-5 cursor-pointer rounded border-0 bg-transparent"
                                />
                                <span className="font-mono-code text-xs text-neutral-200">
                                  {primaryColor}
                                </span>
                              </label>
                              <label className="flex flex-1 cursor-pointer items-center gap-2 rounded-xl border border-white/[0.14] bg-white/[0.06] px-2.5 py-1.5">
                                <input
                                  type="color"
                                  value={secondaryColor}
                                  disabled={generating}
                                  onChange={(e) =>
                                    setSecondaryColor(e.target.value)
                                  }
                                  className="h-5 w-5 cursor-pointer rounded border-0 bg-transparent"
                                />
                                <span className="font-mono-code text-xs text-neutral-200">
                                  {secondaryColor}
                                </span>
                              </label>
                            </div>
                          </div>

                          <div className="flex items-end pb-2.5">
                            <label className="flex cursor-pointer items-center gap-2.5 text-sm text-neutral-200">
                              <input
                                type="checkbox"
                                checked={responsive}
                                disabled={generating}
                                onChange={(e) =>
                                  setResponsive(e.target.checked)
                                }
                                className="h-4 w-4 rounded border-white/30 bg-transparent accent-white"
                              />
                              <span>Responsive layout</span>
                            </label>
                          </div>
                        </div>

                        <input
                          type="text"
                          value={additionalRequirements}
                          onChange={(e) =>
                            setAdditionalRequirements(e.target.value)
                          }
                          disabled={generating}
                          placeholder="Additional requirements (optional — e.g. sticky navbar, FAQ accordion, dark/light toggle)"
                          className="w-full rounded-xl border border-white/[0.14] bg-white/[0.06] px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-400 backdrop-blur-md transition focus:border-white/70 focus:bg-white/[0.1] focus:outline-none focus:ring-2 focus:ring-white/20"
                        />
                      </div>

                      {/* Footer Submit */}
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.1] pt-3.5">
                        <span className="font-mono-code text-[11px] text-neutral-400">
                          Generates clean HTML5, CSS3 &amp; Vanilla JS
                        </span>

                        <button
                          type="submit"
                          disabled={generating || !canSubmit}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black shadow-[0_6px_20px_rgba(255,255,255,0.14)] transition hover:bg-neutral-200 active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-45 sm:w-auto"
                        >
                          {generating ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              <span>Generating website...</span>
                            </>
                          ) : (
                            <>
                              <Wand2 className="h-4 w-4" />
                              <span>{submitButtonLabel}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </section>
                </motion.div>
              )}
            </AnimatePresence>
          </form>
        </motion.div>
      </main>
    </div>
  );
}