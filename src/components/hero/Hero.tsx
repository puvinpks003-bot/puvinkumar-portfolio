"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import {
  ArrowDownRight,
  Download,
  Mail,
  MapPin,
  Terminal,
} from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/ui/SocialIcons";
import { PERSONAL_INFO } from "@/data/portfolio";
import { useSmoothScroll } from "@/components/providers/LenisProvider";

const HERO_STACK_PILLS = [
  "Python",
  "Django",
  "DRF",
  "FastAPI",
  "PostgreSQL",
  "NumPy · Pandas",
];

const HERO_SOCIAL_LINKS = [
  {
    label: "GitHub",
    href: PERSONAL_INFO.contact.github,
    icon: GithubIcon,
    external: true,
  },
  {
    label: "LinkedIn",
    href: PERSONAL_INFO.contact.linkedin,
    icon: LinkedinIcon,
    external: true,
  },
  {
    label: "Email",
    href: `mailto:${PERSONAL_INFO.contact.email}`,
    icon: Mail,
    external: false,
  },
] as const;

export function Hero() {
  const { scrollTo, reducedMotion } = useSmoothScroll();
  const [roleIndex, setRoleIndex] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (reducedMotion) return;
    const timer = window.setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % PERSONAL_INFO.dynamicRoles.length);
    }, 2800);
    return () => window.clearInterval(timer);
  }, [reducedMotion]);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-hero-reveal]", {
        y: 24,
        opacity: 0,
        duration: 0.8,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform",
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden pt-24 pb-8 sm:pt-28 sm:pb-10"
    >
      {/* Subtle architectural background grid + atmospheric electric blue / violet lighting */}
      <div
        aria-hidden="true"
        className="bg-editorial-grid pointer-events-none absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_center,black_25%,transparent_75%)]"
      />
      <div
        aria-hidden="true"
        className="hero-aura pointer-events-none absolute -top-28 left-[15%] h-[420px] w-[420px] rounded-full bg-blue-600/16 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="hero-aura pointer-events-none absolute right-[10%] bottom-[8%] h-[400px] w-[400px] rounded-full bg-violet-600/16 blur-[135px]"
      />

      {/* Centered Editorial Hero Grid */}
      <div className="relative my-auto mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-6 py-4 lg:grid-cols-12 lg:gap-8">
        {/* Left Editorial Column */}
        <div className="z-10 min-w-0 space-y-6 lg:col-span-6">
          {/* Status Pill */}
          <div
            data-hero-reveal
            className="surface-card inline-flex flex-wrap items-center gap-2.5 rounded-full border border-line bg-surface/90 px-4 py-1.5 text-xs text-ink-secondary backdrop-blur-sm"
          >
            <span className="inline-flex items-center gap-2 font-mono text-accent-text">
              <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
              {PERSONAL_INFO.experienceLabel} experience
            </span>
            <span aria-hidden="true" className="text-ink-faint">
              ·
            </span>
            <span className="inline-flex items-center gap-1 font-mono text-ink-muted">
              <MapPin className="h-3 w-3 text-violet-text" aria-hidden="true" />
              {PERSONAL_INFO.location}
            </span>
          </div>

          {/* Title & Name */}
          <div className="space-y-3">
            <p
              data-hero-reveal
              className="font-mono text-xs tracking-[0.24em] text-accent-text uppercase sm:text-sm"
            >
              {PERSONAL_INFO.title}
            </p>
            <h1
              data-hero-reveal
              className="font-display text-[clamp(2.35rem,5.2vw,4.5rem)] leading-[1.02] font-bold tracking-tight text-ink"
            >
              {PERSONAL_INFO.displayFirst}{" "}
              <span className="text-gradient-accent">
                {PERSONAL_INFO.displayLast}
              </span>
            </h1>
          </div>

          {/* Dynamic Role Badge */}
          <div
            data-hero-reveal
            className="surface-card inline-flex w-full max-w-md items-center gap-3 rounded-xl border border-line bg-surface/85 px-4 py-2.5"
          >
            <Terminal
              className="h-4 w-4 shrink-0 text-accent"
              aria-hidden="true"
            />
            <span className="font-mono text-[11px] tracking-wider text-ink-faint uppercase">
              Focus
            </span>
            <div className="relative flex h-6 flex-1 items-center overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.span
                  key={PERSONAL_INFO.dynamicRoles[roleIndex]}
                  initial={reducedMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, y: -10 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="block truncate font-mono text-sm font-medium text-accent-pill-text"
                >
                  {PERSONAL_INFO.dynamicRoles[roleIndex]}
                </motion.span>
              </AnimatePresence>
            </div>
          </div>

          {/* Intro Statement */}
          <p
            data-hero-reveal
            className="max-w-xl text-base leading-relaxed text-ink-secondary sm:text-lg sm:leading-relaxed"
          >
            {PERSONAL_INFO.intro}
          </p>

          {/* Primary CTAs + Quick Social Links */}
          <div
            data-hero-reveal
            className="flex flex-wrap items-center gap-3.5 pt-1"
          >
            <button
              type="button"
              onClick={() => scrollTo("#projects")}
              className="group inline-flex min-h-[48px] items-center gap-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_32px_rgba(59,130,246,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:from-blue-500 hover:to-violet-500"
            >
              <span>Explore Projects</span>
              <ArrowDownRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                aria-hidden="true"
              />
            </button>

            <a
              href={PERSONAL_INFO.resumeUrl}
              download={PERSONAL_INFO.resumeFilename}
              className="surface-card inline-flex min-h-[48px] items-center gap-2.5 rounded-xl border border-line bg-surface px-6 py-3 text-sm font-semibold text-ink transition-colors hover:border-accent-pill-border hover:bg-surface-elevated"
            >
              <Download className="h-4 w-4 text-accent" aria-hidden="true" />
              <span>Download Resume</span>
            </a>

            <div className="flex items-center gap-2 pl-1">
              {HERO_SOCIAL_LINKS.map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.label}
                    href={item.href}
                    target={item.external ? "_blank" : undefined}
                    rel={item.external ? "noopener noreferrer" : undefined}
                    aria-label={item.label}
                    title={item.label}
                    className="surface-card inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-ink-secondary transition-all duration-200 hover:-translate-y-0.5 hover:border-accent-pill-border hover:bg-accent-pill-bg hover:text-ink"
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Core Stack Signature Strip */}
          <div
            data-hero-reveal
            className="flex flex-wrap items-center gap-2 border-t border-line-subtle pt-5"
          >
            <span className="mr-1 font-mono text-[10px] tracking-widest text-ink-faint uppercase">
              Core Stack
            </span>
            {HERO_STACK_PILLS.map((pill) => (
              <span
                key={pill}
                className="rounded-md border border-line-subtle bg-surface px-2.5 py-1 font-mono text-[11px] text-ink-secondary"
              >
                {pill}
              </span>
            ))}
          </div>
        </div>

        {/* Right Editorial Studio Portrait (theme-matched lighting, glow & shirt contrast) */}
        <div
          data-hero-reveal
          className="relative flex items-center justify-center lg:col-span-6 lg:justify-end"
        >
          <div className="relative flex w-full max-w-[380px] items-end justify-center sm:max-w-[440px] lg:max-w-[500px]">
            {/* Ambient studio glow tuned for dark neon contrast without muddying light mode */}
            <div
              aria-hidden="true"
              className="show-in-dark pointer-events-none absolute top-[18%] -left-6 h-72 w-72 rounded-full bg-cyan-500/20 blur-[110px]"
            />
            <div
              aria-hidden="true"
              className="show-in-dark pointer-events-none absolute top-[22%] -right-6 h-72 w-72 rounded-full bg-violet-600/24 blur-[115px]"
            />

            {/* Seamless theme-aware portrait blended naturally into active canvas */}
            <div className="relative aspect-[3/4] w-full overflow-hidden [mask-image:radial-gradient(ellipse_76%_84%_at_50%_49%,black_48%,transparent_79%)]">
              <div className="show-in-dark h-full w-full">
                <Image
                  src="/images/puvinkumar-hero-portrait-dark-v3.jpg"
                  alt="Studio portrait of Puvinkumar S wearing a striped collared button-down shirt against dark studio lighting"
                  width={864}
                  height={1152}
                  loading="eager"
                  fetchPriority="high"
                  sizes="(max-width: 639px) 90vw, (max-width: 1023px) 440px, 500px"
                  className="h-full w-full object-cover object-top select-none"
                />
              </div>
              <div className="show-in-light h-full w-full">
                <Image
                  src="/images/puvinkumar-hero-portrait-light-v3.jpg"
                  alt="Studio portrait of Puvinkumar S wearing a striped collared button-down shirt against a clean light backdrop"
                  width={864}
                  height={1152}
                  loading="eager"
                  fetchPriority="high"
                  sizes="(max-width: 639px) 90vw, (max-width: 1023px) 440px, 500px"
                  className="h-full w-full object-cover object-top select-none"
                />
              </div>
              {/* Soft ground dissolve into active canvas floor */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-canvas via-[var(--theme-canvas-fade)] to-transparent"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Scroll Cue cleanly framed inside viewport */}
      <div className="relative mx-auto mt-4 flex w-full max-w-7xl items-center justify-center px-6">
        <button
          type="button"
          onClick={() => scrollTo("#about")}
          className="inline-flex items-center gap-2.5 rounded-full px-3 py-1 font-mono text-[11px] tracking-[0.22em] text-ink-faint uppercase transition-colors hover:text-ink"
        >
          <span className="h-px w-6 bg-line-strong" />
          <span>Scroll to explore</span>
          <span className="h-px w-6 bg-line-strong" />
        </button>
      </div>
    </section>
  );
}
