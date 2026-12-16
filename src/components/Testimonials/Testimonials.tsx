"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, BadgeCheck, MessageSquarePlus } from "lucide-react";
import { EXPERIENCES } from "@/data/experience";
import { PERSONAL_INFO } from "@/data/portfolio";
import { useSmoothScroll } from "@/components/providers/LenisProvider";
import { SectionHeader } from "@/components/sections/SectionHeader";

gsap.registerPlugin(ScrollTrigger);

export function Testimonials() {
  const { scrollTo, reducedMotion } = useSmoothScroll();
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-collab-card]", {
        y: 22,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 78%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="testimonials"
      className="relative py-24 sm:py-32"
    >
      <div className="hairline-divider mx-auto mb-20 max-w-7xl" />

      <div className="mx-auto max-w-7xl px-6">
        <SectionHeader
          index="04"
          eyebrow="Testimonials & Collaborations"
          title="Verified engineering engagements."
          description="Authentic career collaborations without fabricated quotes—connect directly on LinkedIn or via email for professional references."
        />

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {EXPERIENCES.map((exp) => (
            <article
              key={exp.id}
              data-collab-card
              className="flex flex-col justify-between rounded-3xl border border-[#006BFF]/30 bg-[#05122a]/70 p-6 backdrop-blur-md transition-colors hover:border-[#00CFFF]/50"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00CFFF]/30 bg-[#006BFF]/15 px-3 py-1 font-mono text-[10px] tracking-wider text-[#00CFFF] uppercase">
                    <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{exp.status}</span>
                  </span>
                  <span className="font-mono text-xs text-[#AABBD5]">
                    {exp.period}
                  </span>
                </div>

                <div>
                  <h3 className="font-display text-xl font-bold text-white">
                    {exp.company}
                    {exp.location ? (
                      <span className="ml-2 font-mono text-xs font-normal text-[#AABBD5]">
                        ({exp.location})
                      </span>
                    ) : null}
                  </h3>
                  <p className="mt-0.5 text-sm text-[#00CFFF]">{exp.role}</p>
                </div>

                <p className="text-sm leading-relaxed text-[#AABBD5]">
                  {exp.summary}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap gap-1.5 border-t border-white/10 pt-4">
                {exp.stack.slice(0, 4).map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md border border-white/10 bg-[#020817]/70 px-2.5 py-1 font-mono text-[10px] text-[#AABBD5]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>

        {/* Authentic Endorsement & Reference Card */}
        <div
          data-collab-card
          className="mt-6 flex flex-col items-start justify-between gap-5 rounded-3xl border border-[#00CFFF]/25 bg-[#05122a]/85 p-6 backdrop-blur-md sm:flex-row sm:items-center sm:p-8"
        >
          <div className="flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#00CFFF]/40 bg-[#006BFF]/20 text-[#00CFFF]">
              <MessageSquarePlus className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-display text-lg font-bold text-white">
                Professional References &amp; Recommendations
              </h3>
              <p className="mt-1 text-sm text-[#AABBD5]">
                Only real endorsements are published here. Recruiters can request
                direct engineering references or view verified experience on LinkedIn.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href={PERSONAL_INFO.contact.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#00CFFF]/40 bg-[#006BFF]/20 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#006BFF]/35"
            >
              <span>LinkedIn Profile</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={() => scrollTo("#contact")}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white transition-colors hover:border-[#00CFFF]/50"
            >
              <span>Request Reference</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
