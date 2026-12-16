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
    <div className="mb-12 flex flex-col gap-6 border-b border-white/8 pb-8 md:mb-14 lg:flex-row lg:items-end lg:justify-between">
      <div className="max-w-3xl space-y-3">
        <div className="flex items-center gap-3 font-mono text-xs tracking-[0.22em] text-blue-400 uppercase">
          <span className="rounded-md border border-blue-400/25 bg-blue-500/10 px-2.5 py-0.5 text-blue-300">
            {index}
          </span>
          <span>{eyebrow}</span>
        </div>
        <h2 className="font-display text-3xl leading-[1.1] font-bold tracking-tight text-white sm:text-5xl">
          {title}
        </h2>
      </div>
      {description && (
        <p className="max-w-md border-l border-white/12 pl-4 text-sm leading-relaxed text-zinc-400 sm:text-base">
          {description}
        </p>
      )}
    </div>
  );
}
