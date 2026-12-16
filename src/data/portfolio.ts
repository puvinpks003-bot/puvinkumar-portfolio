export { EXPERIENCES, EDUCATION_AND_CERT } from "./experience";
export type { ExperienceEntry } from "./experience";
export { PROJECTS } from "./projects";
export type { ArchitectureLayer, ProjectItem } from "./projects";
export { HERO_SKILLS, HERO_ACHIEVEMENTS, SKILL_GROUPS } from "./skills";
export type { HeroSkillBar, AchievementItem, SkillGroup } from "./skills";
export { BOTTOM_NAV_ITEMS, HEADER_IDENTITY, HERO_STATS } from "./navigation";

export const PERSONAL_INFO = {
  name: "Puvin Kumar",
  fullName: "Puvinkumar S",
  displayFirst: "Puvin",
  displayLast: "Kumar",
  shortName: "PK",
  title: "Full Stack Developer",
  subtitle: "Full-Stack Developer | Django Specialist",
  experienceLabel: "4 Years 10 Months",
  location: "India (Chennai · Erode)",
  intro: "Turning ideas into powerful digital solutions.",
  resumeUrl: "/Puvin-Kumar-S-Resume.pdf",
  resumeFilename: "Puvinkumar-S-Resume.pdf",
  contact: {
    phone: "+91-6381127757",
    phoneHref: "tel:+916381127757",
    email: "puvinpks003@gmail.com",
    linkedin: "https://www.linkedin.com/in/puvinkumar-s-3b963120a/",
    github: "https://github.com/puvinpks003-bot?tab=repositories",
  },
} as const;

export const ABOUT_STORY = {
  headline:
    "4 years 10 months of end-to-end software development specializing in Python, Django, and scalable web applications.",
  paragraphs: [
    "Having almost 4 years 10 months of experience in end-to-end software development, I bring extensive expertise in the Django framework, a strong foundation in Python, and deep understanding of backend architecture.",
    "Proficient in Agile methodologies with experience in team leadership and project management, I stay actively involved across the full software development lifecycle—from requirement analysis and planning to UX/UI design, backend implementation, testing, and deployment.",
  ],
  highlights: [
    {
      label: "Experience",
      value: "4 Yrs 10 Mos",
      detail: "End-to-end Python & Django web engineering",
    },
    {
      label: "Core Stack",
      value: "Django + DRF",
      detail: "FastAPI, PostgreSQL, AWS RDS & REST APIs",
    },
    {
      label: "Methodology",
      value: "Agile (Jira)",
      detail: "Team leadership, SDLC ownership & collaboration",
    },
    {
      label: "Education",
      value: "B.Sc. Physics",
      detail: "Nandha Arts & Science College (78% Aggregate)",
    },
  ],
  education: {
    degree: "B.Sc. Physics",
    institution: "Nandha Arts and Science College",
    score: "78% Aggregate",
  },
  certification: {
    title: "Python with Django",
    issuer: "Xplore IT Corp",
    year: "2021",
  },
} as const;

export interface ProcessStage {
  step: string;
  title: string;
  summary: string;
  deliverables: string[];
}

export const PROCESS_STAGES: ProcessStage[] = [
  {
    step: "01",
    title: "Requirement Analysis",
    summary:
      "Deconstruct business objectives, domain constraints, user roles, and enterprise rules before designing schemas.",
    deliverables: ["Domain scope", "User role matrix", "Edge-case mapping"],
  },
  {
    step: "02",
    title: "System Architecture",
    summary:
      "Design normalized PostgreSQL / AWS RDS schemas, Django MVT or modular app boundaries, and clean API contracts.",
    deliverables: ["ORM & schema design", "Service boundaries", "API specs"],
  },
  {
    step: "03",
    title: "Backend Development",
    summary:
      "Implement core Python, Django, DRF, and FastAPI services with clean business rules, RBAC, and NumPy/Pandas pipelines.",
    deliverables: ["ORM objects", "DRF / FastAPI endpoints", "Data processing"],
  },
  {
    step: "04",
    title: "API Integration",
    summary:
      "Connect third-party financial providers, Google Maps, Firebase, and mobile/web clients verified via Postman.",
    deliverables: ["3rd-party adapters", "Telemetry & webhooks", "Postman collections"],
  },
  {
    step: "05",
    title: "Frontend",
    summary:
      "Craft responsive React, Next.js, HTML, CSS, JavaScript, and Bootstrap interfaces that surface complex workflows clearly.",
    deliverables: ["Responsive UI", "Data visualizations", "Accessible forms"],
  },
  {
    step: "06",
    title: "Testing",
    summary:
      "Verify data integrity, API contracts, role permissions, and cross-viewport responsiveness throughout Agile sprints.",
    deliverables: ["API verification", "Regression checks", "Sprint QA"],
  },
  {
    step: "07",
    title: "Deployment",
    summary:
      "Ship production builds cleanly with Git/GitHub workflows, AWS basics, RDS storage, and Vercel hosting.",
    deliverables: ["GitHub workflows", "Cloud & RDS setup", "Production release"],
  },
];
