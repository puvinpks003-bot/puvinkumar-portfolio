"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Layers, X } from "lucide-react";
import { ProjectItem, PROJECTS } from "@/data/portfolio";

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onSelectProject: (project: ProjectItem) => void;
}

export function ProjectModal({
  project,
  onClose,
  onSelectProject,
}: ProjectModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (project) {
      if (!dialog.open) {
        dialog.showModal();
      }
      if (bodyRef.current) {
        bodyRef.current.scrollTop = 0;
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [project]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = "";
      onClose();
    };

    dialog.addEventListener("close", handleClose);

    // Progressive enhancement light-dismiss fallback when closedby="any" is unsupported
    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e) && dialog.open) {
        dialog.close();
      }
      pressedOutside = false;
    };

    const supportsClosedBy = "closedBy" in HTMLDialogElement.prototype;
    if (!supportsClosedBy) {
      dialog.addEventListener("pointerdown", onPointerDown);
      dialog.addEventListener("pointerup", onPointerUp);
    }

    return () => {
      dialog.removeEventListener("close", handleClose);
      if (!supportsClosedBy) {
        dialog.removeEventListener("pointerdown", onPointerDown);
        dialog.removeEventListener("pointerup", onPointerUp);
      }
    };
  }, [onClose]);

  const currentIdx = project
    ? PROJECTS.findIndex((p) => p.id === project.id)
    : -1;
  const prevProject =
    currentIdx >= 0
      ? PROJECTS[(currentIdx - 1 + PROJECTS.length) % PROJECTS.length]
      : null;
  const nextProject =
    currentIdx >= 0 ? PROJECTS[(currentIdx + 1) % PROJECTS.length] : null;

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: "any" } as React.DialogHTMLAttributes<HTMLDialogElement>)}
      aria-labelledby="modal-project-title"
      className="project-dialog"
    >
      {project && (
        <div ref={bodyRef} className="max-h-[calc(100dvh-2rem)] overflow-y-auto">
          {/* Sticky Modal Header */}
          <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-line bg-surface-overlay px-5 py-4 backdrop-blur-md sm:px-8">
            <div className="flex items-center gap-3">
              <span className="rounded-md border border-accent-pill-border bg-accent-pill-bg px-2.5 py-1 font-mono text-xs text-accent-text">
                PROJECT {project.number}
              </span>
              <span className="hidden font-mono text-xs text-ink-muted sm:inline">
                {project.category}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Link
                href={`/projects/${project.slug}`}
                onClick={() => dialogRef.current?.close()}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-line bg-surface-chip px-3 py-1.5 font-mono text-xs text-ink-secondary transition-colors hover:border-accent-pill-border hover:text-ink"
              >
                <span>Full Page</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <button
                type="button"
                autoFocus
                onClick={() => dialogRef.current?.close()}
                aria-label="Close project details"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface-chip text-ink-secondary transition-colors hover:border-line-strong hover:bg-surface-chip-hover hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Modal Content */}
          <div className="space-y-8 p-5 sm:p-8">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                {project.methodology && (
                  <span className="rounded-md border border-accent-pill-border bg-accent-pill-bg px-2.5 py-0.5 font-mono text-[11px] text-accent-pill-text">
                    Methodology: {project.methodology}
                  </span>
                )}
                {project.teamSize && (
                  <span className="rounded-md border border-violet-pill-border bg-violet-pill-bg px-2.5 py-0.5 font-mono text-[11px] text-violet-pill-text">
                    Team Size: {project.teamSize}
                  </span>
                )}
              </div>
              <h1
                id="modal-project-title"
                className="font-display text-2xl font-bold tracking-tight text-ink sm:text-4xl"
              >
                {project.title}
              </h1>
              <p className="max-w-3xl text-base leading-relaxed text-ink-secondary">
                {project.fullDescription}
              </p>
            </div>

            {/* Large Visual Preview */}
            <div className="overflow-hidden rounded-2xl border border-line bg-[#07090f]">
              <Image
                src={project.previewImage}
                alt={project.previewAlt}
                width={1200}
                height={750}
                className="h-auto w-full object-cover"
              />
            </div>

            {/* Tech Stack */}
            <div className="space-y-3">
              <h2 className="font-mono text-xs tracking-[0.2em] text-ink-muted uppercase">
                Technology Stack
              </h2>
              <div className="flex flex-wrap gap-2">
                {project.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-lg border border-accent-pill-border bg-accent-pill-bg px-3 py-1.5 font-mono text-xs text-accent-pill-text"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* Responsibilities & Key Features */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-line bg-surface-subtle p-6">
                <h2 className="font-mono text-xs tracking-[0.2em] text-accent-text uppercase">
                  My Responsibilities
                </h2>
                <ul className="mt-4 space-y-3">
                  {project.responsibilities.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 text-sm leading-relaxed text-ink-secondary"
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

              <div className="rounded-2xl border border-line bg-surface-subtle p-6">
                <h2 className="font-mono text-xs tracking-[0.2em] text-violet-text uppercase">
                  Key Features
                </h2>
                <ul className="mt-4 space-y-3">
                  {project.keyFeatures.map((feature, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 text-sm leading-relaxed text-ink-secondary"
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
            </div>

            {/* Architecture Overview */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 font-mono text-xs tracking-[0.2em] text-ink-muted uppercase">
                <Layers className="h-4 w-4 text-accent" aria-hidden="true" />
                <span>Architecture Overview</span>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {project.architectureOverview.map((arch) => (
                  <div
                    key={arch.layer}
                    className="rounded-xl border border-line-subtle bg-surface-elevated p-4"
                  >
                    <p className="font-mono text-[11px] tracking-wider text-accent-text uppercase">
                      {arch.layer}
                    </p>
                    <p className="mt-1 font-display text-base font-semibold text-ink">
                      {arch.components}
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                      {arch.notes}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Modal Footer Prev / Next */}
            {prevProject && nextProject && (
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
                <button
                  type="button"
                  onClick={() => onSelectProject(prevProject)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-line bg-surface-chip px-4 py-2 text-sm font-medium text-ink-secondary transition-colors hover:border-accent-pill-border hover:text-ink"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {prevProject.number}. {prevProject.title}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectProject(nextProject)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-line bg-surface-chip px-4 py-2 text-sm font-medium text-ink-secondary transition-colors hover:border-accent-pill-border hover:text-ink"
                >
                  <span>
                    {nextProject.number}. {nextProject.title}
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
