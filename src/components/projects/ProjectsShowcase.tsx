"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Expand } from "lucide-react";
import { ProjectItem, PROJECTS } from "@/data/portfolio";
import { useSmoothScroll } from "@/components/providers/LenisProvider";
import { ProjectModal } from "@/components/projects/ProjectModal";
import { SectionHeader } from "@/components/sections/SectionHeader";

export function ProjectsShowcase() {
  const { reducedMotion } = useSmoothScroll();
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );

  return (
    <section id="projects" className="relative py-24 sm:py-32">
      <div className="hairline-divider mx-auto mb-20 max-w-7xl" />

      <div className="mx-auto max-w-7xl px-6">
        <SectionHeader
          index="04"
          eyebrow="Featured Projects"
          title="Production systems & architecture."
          description="Inspect architecture layers, responsibilities, and database flows via quick modal or full case study pages."
        />

        {/* Smooth-flowing 2-Column Editorial Grid (zero vertical scroll lock) */}
        <div
          data-projects-grid
          className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-7"
        >
          {PROJECTS.map((project, idx) => {
            const accentBorder =
              project.accent === "violet"
                ? "hover:border-violet-pill-border"
                : project.accent === "cyan"
                  ? "hover:border-cyan-500/45"
                  : "hover:border-accent-pill-border";

            return (
              <motion.article
                key={project.id}
                data-project-card
                initial={reducedMotion ? false : { opacity: 0.85, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.05 }}
                transition={{
                  duration: 0.42,
                  delay: Math.min((idx % 2) * 0.07, 0.14),
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={`surface-card group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-line bg-surface p-5 transition-colors duration-300 sm:p-6 ${accentBorder}`}
              >
                <div className="flex flex-1 flex-col space-y-5">
                  {/* Visual Preview */}
                  <div className="relative overflow-hidden rounded-2xl border border-line bg-[#07090f]">
                    <Image
                      src={project.previewImage}
                      alt={project.previewAlt}
                      width={1200}
                      height={750}
                      loading={idx < 2 ? "eager" : "lazy"}
                      className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                    <div className="pointer-events-none absolute top-3 left-3 rounded-lg border border-white/15 bg-[#050507]/85 px-2.5 py-1 font-mono text-[11px] text-zinc-200 backdrop-blur-sm">
                      {project.number}
                    </div>
                  </div>

                  {/* Metadata & Copy */}
                  <div className="flex flex-1 flex-col space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-block font-mono text-[11px] tracking-wider text-accent-text uppercase">
                        {project.category}
                      </span>
                      {project.teamSize && (
                        <span className="rounded-md border border-line bg-surface-chip px-2 py-0.5 font-mono text-[10px] text-ink-secondary">
                          {project.methodology ?? "Agile"} · Team {project.teamSize}
                        </span>
                      )}
                    </div>

                    <h3 className="font-display text-2xl font-bold tracking-tight text-ink">
                      {project.title}
                    </h3>

                    <p className="text-sm leading-relaxed text-ink-secondary sm:text-base">
                      {project.shortDescription}
                    </p>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {project.techStack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md border border-line bg-surface-subtle px-2.5 py-1 font-mono text-[11px] text-ink-secondary"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-line-subtle pt-5">
                  <button
                    type="button"
                    onClick={() => setSelectedProject(project)}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:from-blue-500 hover:to-violet-500 sm:text-sm"
                  >
                    <Expand className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Inspect Project</span>
                  </button>

                  <Link
                    href={`/projects/${project.slug}`}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-line bg-surface-chip px-4 py-2.5 text-xs font-semibold text-ink-secondary transition-colors hover:border-accent-pill-border hover:text-ink sm:text-sm"
                  >
                    <span>Case Study</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </motion.article>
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
