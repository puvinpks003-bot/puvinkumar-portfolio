"use client";

import { motion } from "framer-motion";

interface FloatingTechIconsProps {
  reducedMotion: boolean;
}

const TECH_BADGES = [
  {
    id: "python",
    label: "Python",
    position: "top-[12%] left-[4%] sm:left-[8%]",
    delay: 0,
    border: "border-[#006BFF]/45",
    icon: (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" aria-hidden="true">
        <path
          d="M11.9 3c-2.9 0-2.7 1.3-2.7 1.3v1.4h2.8v.4H7.9S6 5.9 6 8.8c0 2.9 1.7 2.8 1.7 2.8h1v-1.4s-.1-1.7 1.7-1.7h2.9s1.6 0 1.6-1.5V4.6S15.1 3 11.9 3Zm-1.5.9a.55.55 0 1 1 0 1.1.55.55 0 0 1 0-1.1Z"
          fill="#38BDF8"
        />
        <path
          d="M12.1 21c2.9 0 2.7-1.3 2.7-1.3v-1.4H12v-.4h4.1s1.9.2 1.9-2.7c0-2.9-1.7-2.8-1.7-2.8h-1v1.4s.1 1.7-1.7 1.7h-2.9s-1.6 0-1.6 1.5v2.4S8.9 21 12.1 21Zm1.5-.9a.55.55 0 1 1 0-1.1.55.55 0 0 1 0 1.1Z"
          fill="#FACC15"
        />
      </svg>
    ),
  },
  {
    id: "react",
    label: "React",
    position: "top-[42%] left-[1%] sm:left-[3%]",
    delay: 0.4,
    border: "border-[#00CFFF]/45",
    icon: (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="2" fill="#00CFFF" />
        <ellipse cx="12" cy="12" rx="9" ry="3.5" stroke="#00CFFF" strokeWidth="1.4" />
        <ellipse
          cx="12"
          cy="12"
          rx="9"
          ry="3.5"
          transform="rotate(60 12 12)"
          stroke="#00CFFF"
          strokeWidth="1.4"
        />
        <ellipse
          cx="12"
          cy="12"
          rx="9"
          ry="3.5"
          transform="rotate(120 12 12)"
          stroke="#00CFFF"
          strokeWidth="1.4"
        />
      </svg>
    ),
  },
  {
    id: "postgres",
    label: "PostgreSQL",
    position: "bottom-[26%] left-[5%] sm:left-[9%]",
    delay: 0.8,
    border: "border-[#006BFF]/45",
    icon: (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" aria-hidden="true">
        <ellipse cx="12" cy="6.5" rx="6.5" ry="2.8" stroke="#93C5FD" strokeWidth="1.5" />
        <path
          d="M5.5 6.5v10.5c0 1.5 2.9 2.8 6.5 2.8s6.5-1.3 6.5-2.8V6.5"
          stroke="#93C5FD"
          strokeWidth="1.5"
        />
        <path
          d="M5.5 11.7c0 1.5 2.9 2.8 6.5 2.8s6.5-1.3 6.5-2.8"
          stroke="#00CFFF"
          strokeWidth="1.3"
        />
      </svg>
    ),
  },
  {
    id: "django",
    label: "Django",
    position: "top-[12%] right-[4%] sm:right-[8%]",
    delay: 0.2,
    border: "border-emerald-400/45",
    icon: (
      <span className="font-display text-base font-extrabold tracking-tight text-emerald-400">
        dj
      </span>
    ),
  },
  {
    id: "flutter",
    label: "Flutter",
    position: "top-[42%] right-[1%] sm:right-[3%]",
    delay: 0.6,
    border: "border-[#00CFFF]/45",
    icon: (
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
        <path d="M13.5 3L5 11.5L7.6 14.1L18.7 3H13.5Z" fill="#38BDF8" />
        <path d="M13.5 10.6L9.1 15L13.5 19.4H18.7L14.3 15L18.7 10.6H13.5Z" fill="#006BFF" />
        <path d="M9.1 15L11.7 12.4L14.3 15L11.7 17.6L9.1 15Z" fill="#00CFFF" />
      </svg>
    ),
  },
  {
    id: "code",
    label: "Code",
    position: "bottom-[26%] right-[5%] sm:right-[9%]",
    delay: 1.0,
    border: "border-[#7548FF]/50",
    icon: (
      <span className="font-mono text-sm font-bold text-[#A78BFA]">
        &lt;/&gt;
      </span>
    ),
  },
];

export function FloatingTechIcons({ reducedMotion }: FloatingTechIconsProps) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10">
      {TECH_BADGES.map((badge) => (
        <motion.div
          key={badge.id}
          animate={
            reducedMotion
              ? undefined
              : {
                  y: [0, -7, 0],
                }
          }
          transition={
            reducedMotion
              ? undefined
              : {
                  duration: 3.6,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: badge.delay,
                }
          }
          className={`absolute ${badge.position} flex h-12 w-12 items-center justify-center rounded-2xl border ${badge.border} bg-[#05122a]/80 backdrop-blur-md shadow-[0_0_24px_rgba(0,107,255,0.28)]`}
        >
          {badge.icon}
        </motion.div>
      ))}
    </div>
  );
}
