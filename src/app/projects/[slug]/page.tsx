import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Layers } from "lucide-react";
import { PERSONAL_INFO, PROJECTS } from "@/data/portfolio";
import { Navbar } from "@/components/layout/Navbar";

export async function generateStaticParams() {
  return PROJECTS.map((project) => ({
    slug: project.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = PROJECTS.find((p) => p.slug === slug);
  if (!project) {
    return { title: "Project Not Found" };
  }

  return {
    title: `${project.title} — Case Study`,
    description: project.shortDescription,
    openGraph: {
      title: `${project.title} | ${PERSONAL_INFO.name}`,
      description: project.shortDescription,
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const currentIndex = PROJECTS.findIndex((p) => p.slug === slug);
  if (currentIndex === -1) {
    notFound();
  }

  const project = PROJECTS[currentIndex];
  const prevProject =
    PROJECTS[(currentIndex - 1 + PROJECTS.length) % PROJECTS.length];
  const nextProject = PROJECTS[(currentIndex + 1) % PROJECTS.length];

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <Navbar />

      <main id="main-content" className="mx-auto max-w-6xl px-6 pt-28 pb-24">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/#projects"
            className="surface-card inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-line bg-surface px-4 py-2 font-mono text-xs text-ink-secondary transition-colors hover:border-accent-pill-border hover:text-ink"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Projects</span>
          </Link>

          <span className="font-mono text-xs tracking-widest text-accent uppercase">
            Case Study {project.number} / {String(PROJECTS.length).padStart(2, "0")}
          </span>
        </div>

        <header className="space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            <p className="font-mono text-xs tracking-[0.2em] text-accent-text uppercase">
              {project.category}
            </p>
            {project.methodology && (
              <span className="rounded-md border border-line bg-surface-chip px-2.5 py-0.5 font-mono text-[11px] text-ink-secondary">
                Methodology: {project.methodology}
              </span>
            )}
            {project.teamSize && (
              <span className="rounded-md border border-line bg-surface-chip px-2.5 py-0.5 font-mono text-[11px] text-ink-secondary">
                Team Size: {project.teamSize}
              </span>
            )}
          </div>
          <h1 className="font-display text-[clamp(1.75rem,4.6vw,3.5rem)] leading-[1.08] font-extrabold tracking-tight text-ink break-words">
            {project.title}
          </h1>
          <p className="max-w-3xl text-lg leading-relaxed text-ink-secondary">
            {project.fullDescription}
          </p>

          <div className="flex flex-wrap gap-2 pt-2">
            {project.techStack.map((tech) => (
              <span
                key={tech}
                className="rounded-lg border border-accent-pill-border bg-accent-pill-bg px-3 py-1.5 font-mono text-xs text-accent-pill-text"
              >
                {tech}
              </span>
            ))}
          </div>
        </header>

        <div className="mt-10 overflow-hidden rounded-3xl border border-line bg-[#07090f] shadow-2xl">
          <Image
            src={project.previewImage}
            alt={project.previewAlt}
            width={1200}
            height={750}
            preload
            className="h-auto w-full object-cover"
          />
        </div>

        <section className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="surface-card rounded-2xl border border-line bg-surface p-7">
            <h2 className="font-mono text-xs tracking-[0.2em] text-accent-text uppercase">
              My Responsibilities
            </h2>
            <ul className="mt-5 space-y-3.5">
              {project.responsibilities.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 text-sm leading-relaxed text-ink-secondary sm:text-base"
                >
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="surface-card rounded-2xl border border-line bg-surface p-7">
            <h2 className="font-mono text-xs tracking-[0.2em] text-violet-text uppercase">
              Key Features
            </h2>
            <ul className="mt-5 space-y-3.5">
              {project.keyFeatures.map((feature, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 text-sm leading-relaxed text-ink-secondary sm:text-base"
                >
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-accent"
                  />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mt-12 space-y-5">
          <div className="flex items-center gap-2 font-mono text-xs tracking-[0.2em] text-ink-muted uppercase">
            <Layers className="h-4 w-4 text-accent" aria-hidden="true" />
            <h2>Architecture Overview</h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {project.architectureOverview.map((layer) => (
              <div
                key={layer.layer}
                className="surface-card rounded-2xl border border-line bg-surface p-6"
              >
                <p className="font-mono text-xs tracking-wider text-accent-text uppercase">
                  {layer.layer}
                </p>
                <h3 className="mt-2 font-display text-xl font-semibold text-ink">
                  {layer.components}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                  {layer.notes}
                </p>
              </div>
            ))}
          </div>
        </section>

        <nav
          aria-label="Project navigation"
          className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-8"
        >
          <Link
            href={`/projects/${prevProject.slug}`}
            className="surface-card inline-flex min-h-[48px] items-center gap-3 rounded-xl border border-line bg-surface px-5 py-3 text-sm font-medium text-ink-secondary transition-colors hover:border-accent-pill-border hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4 text-accent" aria-hidden="true" />
            <span>
              {prevProject.number}. {prevProject.title}
            </span>
          </Link>

          <Link
            href={`/projects/${nextProject.slug}`}
            className="surface-card inline-flex min-h-[48px] items-center gap-3 rounded-xl border border-line bg-surface px-5 py-3 text-sm font-medium text-ink-secondary transition-colors hover:border-accent-pill-border hover:text-ink"
          >
            <span>
              {nextProject.number}. {nextProject.title}
            </span>
            <ArrowRight className="h-4 w-4 text-accent" aria-hidden="true" />
          </Link>
        </nav>
      </main>
    </div>
  );
}
