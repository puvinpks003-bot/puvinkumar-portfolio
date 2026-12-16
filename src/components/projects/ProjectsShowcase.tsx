"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, Expand } from "lucide-react";
import { ProjectItem, PROJECTS } from "@/data/portfolio";
import { useSmoothScroll } from "@/components/providers/LenisProvider";
import { ProjectModal } from "@/components/projects/ProjectModal";

gsap.registerPlugin(ScrollTrigger);

export function ProjectsShowcase() {
  const { reducedMotion } = useSmoothScroll();
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [progress, setProgress] = useState(0);

  const sectionRef = useRef<HTMLElement>(null);
  const pinTriggerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (
      reducedMotion ||
      !sectionRef.current ||
      !pinTriggerRef.current ||
      !trackRef.current
    ) {
      return;
    }

    const mm = gsap.matchMedia();

    mm.add("(min-width: 1024px)", () => {
      const track = trackRef.current;
      const triggerEl = pinTriggerRef.current;
      if (!track || !triggerEl) return;

      const getDistance = () =>
        Math.max(0, track.scrollWidth - triggerEl.clientWidth);

      const tween = gsap.to(track, {
        x: () => -getDistance(),
        ease: "none",
        scrollTrigger: {
          trigger: triggerEl,
          pin: true,
          scrub: 0.75,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          end: () => `+=${Math.max(getDistance(), 1200)}`,
          onUpdate: (self) => {
            setProgress(self.progress);
            const idx = Math.min(
              PROJECTS.length - 1,
              Math.floor(self.progress * PROJECTS.length)
            );
            setActiveIndex(idx);
          },
        },
      });

      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    });

    mm.add("(max-width: 1023px)", () => {
      gsap.from("[data-mobile-project-card]", {
        y: 28,
        opacity: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 80%",
          once: true,
        },
      });
    });

    return () => mm.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="relative py-20 sm:py-28"
    >
      <div className="hairline-divider mx-auto mb-16 max-w-7xl" />

      {/* Pinned Desktop Horizontal Gallery Container */}
      <div
        ref={pinTriggerRef}
        className="relative overflow-hidden lg:flex lg:min-h-[100svh] lg:flex-col lg:justify-center lg:py-10"
      >
        {/* Header Bar */}
        <div className="mx-auto mb-8 flex w-full max-w-7xl flex-col gap-5 px-6 lg:mb-10 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2.5">
            <div className="flex items-center gap-3 font-mono text-xs tracking-[0.22em] text-blue-400 uppercase">
              <span className="rounded-md border border-blue-400/25 bg-blue-500/10 px-2 py-0.5 text-blue-300">
                01
              </span>
              <span>Featured Projects</span>
            </div>
            <h2 className="font-display text-3xl leading-[1.08] font-bold tracking-tight text-white sm:text-5xl">
              Production systems &amp; architecture.
            </h2>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 lg:flex-col lg:items-end">
            <p className="max-w-md text-sm text-zinc-400 lg:text-right">
              Inspect architecture layers, responsibilities, and database flows via quick modal or full case study pages.
            </p>
            <div className="hidden items-center gap-3 lg:flex">
              <span className="font-mono text-xs text-zinc-400 tabular-nums">
                {String(activeIndex + 1).padStart(2, "0")} /{" "}
                {String(PROJECTS.length).padStart(2, "0")}
              </span>
              <div className="h-1 w-32 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full bg-gradient-to-r from-blue-500 to-violet-500 transition-[width] duration-100"
                  style={{ width: `${Math.max(12, progress * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Horizontal Track on Desktop / Vertical Stack on Mobile */}
        <div
          ref={trackRef}
          className="flex flex-col gap-6 px-6 lg:w-max lg:flex-row lg:gap-8 lg:px-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))] lg:pr-24"
        >
          {PROJECTS.map((project, idx) => {
            const accentBorder =
              project.accent === "violet"
                ? "hover:border-violet-400/45"
                : project.accent === "cyan"
                  ? "hover:border-cyan-400/45"
                  : "hover:border-blue-400/45";

            return (
              <article
                key={project.id}
                data-mobile-project-card
                className={`group relative flex w-full flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-[#0b0c10] p-5 transition-colors duration-300 sm:p-6 lg:w-[min(78vw,860px)] lg:shrink-0 lg:p-7 ${accentBorder}`}
              >
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
                  {/* Visual Preview */}
                  <div className="relative overflow-hidden rounded-2xl border border-white/8 bg-[#07090f] lg:col-span-7">
                    <Image
                      src={project.previewImage}
                      alt={project.previewAlt}
                      width={1200}
                      height={750}
                      loading={idx === 0 ? "eager" : "lazy"}
                      className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                    <div className="pointer-events-none absolute top-3 left-3 rounded-lg border border-white/12 bg-[#050507]/85 px-2.5 py-1 font-mono text-[11px] text-zinc-200 backdrop-blur-sm">
                      {project.number}
                    </div>
                  </div>

                  {/* Metadata & Actions */}
                  <div className="flex flex-col justify-between space-y-5 lg:col-span-5">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-block font-mono text-[11px] tracking-wider text-blue-300 uppercase">
                          {project.category}
                        </span>
                        {project.teamSize && (
                          <span className="rounded-md border border-white/10 bg-white/4 px-2 py-0.5 font-mono text-[10px] text-zinc-300">
                            {project.methodology ?? "Agile"} · Team {project.teamSize}
                          </span>
                        )}
                      </div>
                      <h3 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                        {project.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-zinc-300 sm:text-base">
                        {project.shortDescription}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {project.techStack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md border border-white/10 bg-[#121521] px-2.5 py-1 font-mono text-[11px] text-zinc-300"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => setSelectedProject(project)}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-gradient-to-r from-[#006BFF] to-[#00CFFF] px-4 py-2.5 text-xs font-semibold text-white transition-all hover:shadow-[0_0_20px_rgba(0,207,255,0.4)] sm:text-sm"
                      >
                        <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Inspect Project</span>
                      </button>

                      <Link
                        href={`/projects/${project.slug}`}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/12 bg-white/4 px-4 py-2.5 text-xs font-semibold text-zinc-200 transition-colors hover:border-[#00CFFF]/50 hover:text-white sm:text-sm"
                      >
                        <span>Case Study</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>

                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#006BFF]/35 bg-[#05122a] px-3.5 py-2.5 font-mono text-xs text-[#AABBD5] transition-colors hover:border-[#00CFFF]/60 hover:text-white"
                        >
                          <span>GitHub</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onSelectProject={(project) => setSelectedProject(project)}
      />
    </section>
  );
}
