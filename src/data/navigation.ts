export interface BottomNavItem {
  id: string;
  label: string;
  href: string;
  icon: "home" | "projects" | "experience" | "cube" | "skills" | "testimonials" | "contact";
  isCenter?: boolean;
}

export const HEADER_IDENTITY = {
  name: "Puvin Kumar",
  fullName: "Puvinkumar S",
  designation: "Full Stack Developer",
  subtitle: "Full-Stack Developer | Django Specialist",
  greeting: "Hello, I'm 👋",
  tagline: "Turning ideas into powerful digital solutions.",
  resumeUrl: "/Puvin-Kumar-S-Resume.pdf",
  resumeFilename: "Puvinkumar-S-Resume.pdf",
} as const;

export const HERO_STATS = [
  { id: "exp", value: "3+", label: "Years", sublabel: "4 Yrs 10 Mos", icon: "briefcase" as const },
  { id: "proj", value: "10+", label: "Projects", sublabel: "Production Apps", icon: "folder" as const },
  { id: "ded", value: "100%", label: "Dedication", sublabel: "Full SDLC", icon: "rocket" as const },
] as const;

export const BOTTOM_NAV_ITEMS: BottomNavItem[] = [
  { id: "hero", label: "Home", href: "#hero", icon: "home" },
  { id: "projects", label: "Projects", href: "#projects", icon: "projects" },
  { id: "experience", label: "Experience", href: "#experience", icon: "experience" },
  { id: "center-cube", label: "3D Core", href: "#hero", icon: "cube", isCenter: true },
  { id: "skills", label: "Skills", href: "#skills", icon: "skills" },
  { id: "testimonials", label: "Testimonials", href: "#testimonials", icon: "testimonials" },
  { id: "contact", label: "Contact", href: "#contact", icon: "contact" },
];
