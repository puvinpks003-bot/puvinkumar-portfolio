interface SectionHeaderProps {
  index: string;
  eyebrow: string;
  title: string;
  description?: string;
}

export function SectionHeader({
  index,
  eyebrow,
  title,
  description,
}: SectionHeaderProps) {
  return (
    <div className="mb-12 flex flex-col gap-6 border-b border-line-subtle pb-8 md:mb-14 lg:flex-row lg:items-end lg:justify-between">
      <div className="max-w-3xl space-y-3">
        <div className="flex items-center gap-3 font-mono text-xs tracking-[0.22em] text-accent uppercase">
          <span className="rounded-md border border-accent-pill-border bg-accent-pill-bg px-2.5 py-0.5 text-accent-text">
            {index}
          </span>
          <span>{eyebrow}</span>
        </div>
        <h2 className="font-display text-3xl leading-[1.1] font-bold tracking-tight text-ink sm:text-5xl">
          {title}
        </h2>
      </div>
      {description && (
        <p className="max-w-md border-l border-line pl-4 text-sm leading-relaxed text-ink-muted sm:text-base">
          {description}
        </p>
      )}
    </div>
  );
}
