"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import {
  ArrowRight,
  Box,
  Briefcase,
  CheckCircle2,
  Code2,
  Download,
  FolderKanban,
  Home,
  Pause,
  Play,
  RotateCcw,
  Send,
  Sparkles,
  Trophy,
  User,
  Workflow,
  Zap,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { PERSONAL_INFO } from "@/data/portfolio";
import { useSmoothScroll } from "@/components/providers/LenisProvider";
import type { CameraPreset, ViewerMode } from "@/components/hero/HeroScene";

const HeroScene = dynamic(() => import("@/components/hero/HeroScene"), {
  ssr: false,
  loading: () => (
    <div
      aria-hidden="true"
      className="flex h-full w-full items-center justify-center"
    >
      <div className="h-64 w-64 rounded-full border border-blue-500/25 bg-blue-500/10 blur-2xl" />
    </div>
  ),
});

const VIEW_MODES: { id: ViewerMode; label: string }[] = [
  { id: "avatar", label: "Avatar" },
  { id: "clay", label: "Clay" },
  { id: "hologram", label: "Holo" },
  { id: "wireframe", label: "Mesh" },
];

const SKILL_BARS = [
  {
    name: "Python & Django",
    tag: "Backend",
    width: "95%",
    barClass: "from-sky-400 to-blue-600",
  },
  {
    name: "Django REST & FastAPI",
    tag: "APIs",
    width: "90%",
    barClass: "from-violet-400 to-indigo-600",
  },
  {
    name: "PostgreSQL & AWS RDS",
    tag: "Database",
    width: "88%",
    barClass: "from-cyan-400 to-teal-500",
  },
  {
    name: "NumPy, Pandas & Matplotlib",
    tag: "Analytics",
    width: "84%",
    barClass: "from-amber-400 to-orange-500",
  },
  {
    name: "HTML, CSS, JS & Bootstrap",
    tag: "Frontend",
    width: "82%",
    barClass: "from-emerald-400 to-green-500",
  },
] as const;

const CREDENTIALS = [
  "4 Years 10 Months Web & Backend Experience",
  "Datamoo.ai (Chennai), Freelance & Sip Infra (Erode)",
  "B.Sc. Physics (78%) · Python & Django Certified",
] as const;

export function Hero() {
  const { scrollTo, reducedMotion } = useSmoothScroll();
  const sectionRef = useRef<HTMLElement>(null);

  const [mode, setMode] = useState<ViewerMode>("avatar");
  const [autoRotate, setAutoRotate] = useState(true);
  const [cameraPreset, setCameraPreset] = useState<{
    view: CameraPreset;
    seq: number;
  }>({ view: "front", seq: 0 });
  const [zoomDistance, setZoomDistance] = useState(5.65);

  const effectiveAutoRotate = autoRotate && !reducedMotion;

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-hero-panel]", {
        y: 22,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform",
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const handleFrontView = () => {
    setAutoRotate(false);
    setCameraPreset((prev) => ({ view: "front", seq: prev.seq + 1 }));
  };

  const handleBackView = () => {
    setAutoRotate(false);
    setCameraPreset((prev) => ({ view: "back", seq: prev.seq + 1 }));
  };

  const handleResetView = () => {
    setMode("avatar");
    setZoomDistance(5.65);
    setAutoRotate(!reducedMotion);
    setCameraPreset((prev) => ({ view: "front", seq: prev.seq + 1 }));
  };

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[#040712] pt-20 pb-6 sm:pt-22"
    >
      {/* Deep Futuristic Volumetric Cobalt & Obsidian Background Lighting */}
      <div
        aria-hidden="true"
        className="bg-editorial-grid pointer-events-none absolute inset-0 opacity-35 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 h-[640px] w-[520px] -translate-x-1/2 bg-[radial-gradient(ellipse_at_50%_38%,rgba(37,99,235,0.32)_0%,rgba(56,189,248,0.12)_40%,transparent_72%)] blur-2xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-8 h-[360px] w-[360px] rounded-full bg-blue-600/16 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-8 bottom-12 h-[360px] w-[360px] rounded-full bg-violet-600/14 blur-[130px]"
      />

      {/* Main Content Container */}
      <div className="relative mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-4 sm:px-6">
        {/* Top Mode Switcher Bar (matching top-right pill in reference) */}
        <div
          data-hero-panel
          className="mb-4 flex flex-wrap items-center justify-between gap-3 lg:justify-end"
        >
          <span className="inline-flex items-center gap-2 font-mono text-[11px] tracking-widest text-blue-300/80 uppercase lg:hidden">
            <Box className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
            <span>360° Full-Body Showcase</span>
          </span>

          <div
            role="group"
            aria-label="3D model shader view modes"
            className="inline-flex items-center gap-1 rounded-full border border-blue-400/25 bg-[#070d1e]/85 p-1.5 backdrop-blur-md shadow-[0_8px_30px_rgba(0,0,0,0.5)]"
          >
            {VIEW_MODES.map((m, idx) => {
              const active = mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-[11px] tracking-wider uppercase transition-all ${
                    active
                      ? "bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow-[0_0_18px_rgba(59,130,246,0.55)]"
                      : "text-zinc-300 hover:text-white"
                  }`}
                >
                  {idx === 0 && (
                    <User className="h-3 w-3" aria-hidden="true" />
                  )}
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3-Column Futuristic Showcase Grid */}
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-5">
          {/* LEFT HUD PANEL: Intro, CTA & Key Metrics */}
          <div
            data-hero-panel
            className="relative order-1 overflow-hidden rounded-3xl border border-blue-400/25 bg-[#070b18]/78 p-6 backdrop-blur-md shadow-[0_20px_60px_rgba(0,0,0,0.55)] sm:p-7 lg:col-span-4"
          >
            {/* Subtle </> corner mark */}
            <Code2
              aria-hidden="true"
              className="pointer-events-none absolute top-5 right-5 h-12 w-12 text-blue-500/15"
            />

            <div className="relative space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/12 px-3.5 py-1 text-xs font-medium text-blue-200">
                <Sparkles className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
                <span>Hello, I&apos;m</span>
              </div>

              <div className="space-y-2">
                <h1 className="font-display text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.03] font-bold tracking-tight text-white">
                  Puvinkumar{" "}
                  <span className="text-gradient-accent">S</span>
                </h1>
                <p className="font-mono text-xs tracking-wider text-blue-300 uppercase sm:text-sm">
                  {PERSONAL_INFO.title}
                </p>
              </div>

              <p className="text-sm leading-relaxed text-zinc-300 sm:text-base">
                {PERSONAL_INFO.intro}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => scrollTo("#projects")}
                  className="group inline-flex min-h-[46px] items-center gap-2 rounded-full border border-sky-400/50 bg-gradient-to-r from-blue-600/90 to-sky-500/80 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_0_24px_rgba(59,130,246,0.4)] transition-all hover:from-blue-500 hover:to-sky-400"
                >
                  <span>Explore My Work</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </button>

                <a
                  href={PERSONAL_INFO.resumeUrl}
                  download={PERSONAL_INFO.resumeFilename}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2.5 text-xs font-semibold text-zinc-100 transition-colors hover:border-blue-400/50 hover:bg-white/10 sm:text-sm"
                >
                  <Download className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
                  <span>Resume</span>
                </a>
              </div>

              {/* Bottom 3-column mini-stats matching reference */}
              <div className="grid grid-cols-3 gap-2 border-t border-white/10 pt-5">
                <div className="text-center">
                  <Briefcase
                    className="mx-auto mb-1.5 h-4 w-4 text-sky-400"
                    aria-hidden="true"
                  />
                  <p className="font-display text-lg font-bold text-white sm:text-xl">
                    4+ Yrs
                  </p>
                  <p className="font-mono text-[10px] text-zinc-400">
                    4 Yrs 10 Mos
                  </p>
                </div>

                <div className="border-x border-white/10 px-1 text-center">
                  <FolderKanban
                    className="mx-auto mb-1.5 h-4 w-4 text-blue-400"
                    aria-hidden="true"
                  />
                  <p className="font-display text-lg font-bold text-white sm:text-xl">
                    6
                  </p>
                  <p className="font-mono text-[10px] text-zinc-400">
                    Systems Built
                  </p>
                </div>

                <div className="text-center">
                  <Workflow
                    className="mx-auto mb-1.5 h-4 w-4 text-violet-400"
                    aria-hidden="true"
                  />
                  <p className="font-display text-lg font-bold text-white sm:text-xl">
                    Agile
                  </p>
                  <p className="font-mono text-[10px] text-zinc-400">
                    Full SDLC
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* CENTER 3D FULL-BODY AVATAR STAGE + FLOATING TECH BADGES */}
          <div className="relative order-2 flex flex-col items-center lg:col-span-4">
            <div className="relative h-[470px] w-full sm:h-[530px] lg:h-[565px]">
              {/* Floating Left Tech Badges */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-14 left-1 z-10 flex h-11 w-11 items-center justify-center rounded-xl border border-blue-400/35 bg-[#080f24]/85 font-mono text-[10px] font-bold text-amber-300 shadow-[0_0_20px_rgba(59,130,246,0.28)] backdrop-blur-sm sm:left-3"
              >
                PY
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-0 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-xl border border-sky-400/35 bg-[#080f24]/85 font-mono text-[10px] font-bold text-sky-300 shadow-[0_0_20px_rgba(56,189,248,0.25)] backdrop-blur-sm sm:left-2"
              >
                API
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-28 left-2 z-10 flex h-11 w-11 items-center justify-center rounded-xl border border-indigo-400/35 bg-[#080f24]/85 font-mono text-[10px] font-bold text-blue-200 shadow-[0_0_20px_rgba(59,130,246,0.25)] backdrop-blur-sm sm:left-4"
              >
                SQL
              </div>

              {/* Floating Right Tech Badges */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-14 right-1 z-10 flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-400/35 bg-[#080f24]/85 font-mono text-xs font-bold text-emerald-300 shadow-[0_0_20px_rgba(16,185,129,0.22)] backdrop-blur-sm sm:right-3"
              >
                dj
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 right-0 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-xl border border-cyan-400/35 bg-[#080f24]/85 font-mono text-[10px] font-bold text-cyan-300 shadow-[0_0_20px_rgba(6,182,212,0.24)] backdrop-blur-sm sm:right-2"
              >
                DRF
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-28 right-2 z-10 flex h-11 w-11 items-center justify-center rounded-xl border border-violet-400/35 bg-[#080f24]/85 font-mono text-[10px] font-bold text-violet-300 shadow-[0_0_20px_rgba(139,92,246,0.24)] backdrop-blur-sm sm:right-4"
              >
                &lt;/&gt;
              </div>

              <HeroScene
                mode={mode}
                autoRotate={effectiveAutoRotate}
                cameraPreset={cameraPreset}
                zoomDistance={zoomDistance}
                reducedMotion={reducedMotion}
              />
            </div>

            {/* Bottom Floating 3D Control Pill matching reference */}
            <div className="z-20 -mt-5 flex flex-wrap items-center justify-center gap-1 rounded-full border border-blue-400/30 bg-[#070d1e]/90 px-2.5 py-1.5 backdrop-blur-md shadow-[0_12px_36px_rgba(0,0,0,0.65)]">
              <button
                type="button"
                onClick={() => setAutoRotate((prev) => !prev)}
                aria-pressed={effectiveAutoRotate}
                aria-label={
                  effectiveAutoRotate ? "Pause 360° orbit" : "Start 360° orbit"
                }
                className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3 font-mono text-[11px] transition-colors ${
                  effectiveAutoRotate
                    ? "bg-blue-600/30 text-sky-200 border border-blue-400/40"
                    : "text-zinc-300 hover:bg-white/8 hover:text-white"
                }`}
              >
                {effectiveAutoRotate ? (
                  <Pause className="h-3 w-3" aria-hidden="true" />
                ) : (
                  <Play className="h-3 w-3" aria-hidden="true" />
                )}
                <span>360°</span>
              </button>

              <span aria-hidden="true" className="h-4 w-px bg-white/12" />

              <button
                type="button"
                onClick={handleFrontView}
                className="inline-flex h-8 items-center gap-1 rounded-full px-3 font-mono text-[11px] text-zinc-200 transition-colors hover:bg-white/8 hover:text-white"
              >
                <span>Front</span>
              </button>

              <span aria-hidden="true" className="h-4 w-px bg-white/12" />

              <button
                type="button"
                onClick={handleBackView}
                className="inline-flex h-8 items-center gap-1 rounded-full px-3 font-mono text-[11px] text-zinc-200 transition-colors hover:bg-white/8 hover:text-white"
              >
                <span>Back</span>
              </button>

              <span aria-hidden="true" className="h-4 w-px bg-white/12" />

              <button
                type="button"
                onClick={() =>
                  setZoomDistance((prev) =>
                    Math.max(4.0, Number((prev - 0.45).toFixed(2)))
                  )
                }
                aria-label="Zoom in 3D avatar"
                title="Zoom in"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-zinc-300 transition-colors hover:bg-white/8 hover:text-white"
              >
                <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() =>
                  setZoomDistance((prev) =>
                    Math.min(7.2, Number((prev + 0.45).toFixed(2)))
                  )
                }
                aria-label="Zoom out 3D avatar"
                title="Zoom out"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-zinc-300 transition-colors hover:bg-white/8 hover:text-white"
              >
                <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={handleResetView}
                aria-label="Reset 3D camera view"
                title="Reset view"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-zinc-300 transition-colors hover:bg-white/8 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* RIGHT HUD PANELS: My Skills + Credentials & Highlights */}
          <div
            data-hero-panel
            className="order-3 space-y-4 lg:col-span-4"
          >
            {/* Card 1: My Skills */}
            <div className="rounded-3xl border border-blue-400/25 bg-[#070b18]/78 p-5 backdrop-blur-md shadow-[0_20px_60px_rgba(0,0,0,0.55)] sm:p-6">
              <div className="mb-4 flex items-center gap-2.5">
                <Zap className="h-4 w-4 text-sky-400" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold text-white">
                  My Skills
                </h2>
              </div>

              <div className="space-y-3.5">
                {SKILL_BARS.map((skill) => (
                  <div key={skill.name} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-zinc-200">
                        {skill.name}
                      </span>
                      <span className="font-mono text-[10px] tracking-wider text-zinc-400 uppercase">
                        {skill.tag}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${skill.barClass}`}
                        style={{ width: skill.width }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Card 2: Verified Credentials & Highlights */}
            <div className="rounded-3xl border border-blue-400/25 bg-[#070b18]/78 p-5 backdrop-blur-md shadow-[0_20px_60px_rgba(0,0,0,0.55)] sm:p-6">
              <div className="mb-3.5 flex items-center gap-2.5">
                <Trophy className="h-4 w-4 text-amber-400" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold text-white">
                  Credentials
                </h2>
              </div>

              <ul className="space-y-2.5">
                {CREDENTIALS.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-xs leading-relaxed text-zinc-300 sm:text-sm"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Floating Futuristic Navigation Dock (Desktop) */}
      <div
        data-hero-panel
        className="relative mx-auto mt-6 hidden w-full max-w-4xl px-6 lg:block"
      >
        <nav
          aria-label="Showcase quick navigation"
          className="flex items-center justify-between rounded-2xl border border-blue-400/25 bg-[#070c1b]/88 px-6 py-2.5 backdrop-blur-md shadow-[0_16px_48px_rgba(0,0,0,0.65)]"
        >
          <button
            type="button"
            onClick={() => scrollTo(0)}
            className="flex flex-col items-center gap-1 rounded-xl px-3 py-1 text-sky-300 transition-colors hover:text-white"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-500/20 shadow-[0_0_16px_rgba(59,130,246,0.45)]">
              <Home className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-[11px] font-medium">Home</span>
          </button>

          <button
            type="button"
            onClick={() => scrollTo("#projects")}
            className="flex flex-col items-center gap-1 rounded-xl px-3 py-1 text-zinc-400 transition-colors hover:text-white"
          >
            <FolderKanban className="h-4 w-4" aria-hidden="true" />
            <span className="text-[11px] font-medium">Projects</span>
          </button>

          <button
            type="button"
            onClick={() => scrollTo("#experience")}
            className="flex flex-col items-center gap-1 rounded-xl px-3 py-1 text-zinc-400 transition-colors hover:text-white"
          >
            <Briefcase className="h-4 w-4" aria-hidden="true" />
            <span className="text-[11px] font-medium">Experience</span>
          </button>

          {/* Center glowing 3D Cube toggle */}
          <button
            type="button"
            onClick={() => setAutoRotate((prev) => !prev)}
            aria-label="Toggle 3D avatar rotation"
            title="Toggle 3D rotation"
            className="flex h-12 w-12 items-center justify-center rounded-full border border-sky-400/50 bg-gradient-to-br from-blue-600/35 to-sky-500/25 text-sky-200 shadow-[0_0_24px_rgba(59,130,246,0.5)] transition-transform hover:scale-105"
          >
            <Box className="h-5 w-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => scrollTo("#skills")}
            className="flex flex-col items-center gap-1 rounded-xl px-3 py-1 text-zinc-400 transition-colors hover:text-white"
          >
            <Code2 className="h-4 w-4" aria-hidden="true" />
            <span className="text-[11px] font-medium">Skills</span>
          </button>

          <button
            type="button"
            onClick={() => scrollTo("#process")}
            className="flex flex-col items-center gap-1 rounded-xl px-3 py-1 text-zinc-400 transition-colors hover:text-white"
          >
            <Workflow className="h-4 w-4" aria-hidden="true" />
            <span className="text-[11px] font-medium">Process</span>
          </button>

          <button
            type="button"
            onClick={() => scrollTo("#contact")}
            className="flex flex-col items-center gap-1 rounded-xl px-3 py-1 text-zinc-400 transition-colors hover:text-white"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span className="text-[11px] font-medium">Contact</span>
          </button>
        </nav>
      </div>
    </section>
  );
}
