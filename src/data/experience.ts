export interface ExperienceEntry {
  id: string;
  company: string;
  location?: string;
  role: string;
  period: string;
  status: string;
  summary: string;
  highlights: string[];
  stack: string[];
}

export const EXPERIENCES: ExperienceEntry[] = [
  {
    id: "sip-infra",
    company: "Sip Infra",
    location: "Erode",
    role: "Django Developer",
    period: "April 2026 – Present",
    status: "Current Role",
    summary:
      "Developing Django-based enterprise platforms in Erode, spanning solar CRM business workflows and connected EV mobility infrastructure.",
    highlights: [
      "Building backend workflows and relational data models for the SIP INFRA Solar CRM lead pipeline and quotation processes.",
      "Contributing to the SIP MOBILITY EV charging ecosystem with backend APIs, Google Maps integration, and telemetry workflows.",
      "Coordinating across web and mobile touchpoints to ensure reliable data integrity and operational clarity.",
    ],
    stack: ["Python", "Django", "Django REST Framework", "PostgreSQL", "Google Maps"],
  },
  {
    id: "freelance",
    company: "Freelance",
    role: "Django Developer",
    period: "Nov 2024 – Feb 2026",
    status: "Independent Engineering",
    summary:
      "Delivered full-cycle Python and Django web applications including multi-role assessment platforms, polling systems, media utilities, and REST APIs.",
    highlights: [
      "Engineered the Online Exam Platform supporting Admin, Teacher, and Student user types with role-based access and validation.",
      "Built custom full-stack systems including polling workflows and video/media processing pipelines.",
      "Owned end-to-end delivery from requirement gathering and API verification in Postman to deployment.",
    ],
    stack: ["Python", "Django", "PostgreSQL", "FastAPI", "Next.js", "TypeScript"],
  },
  {
    id: "datamoo-ai",
    company: "Datamoo.ai",
    location: "Chennai",
    role: "Django Developer",
    period: "Nov 2021 – Mar 2025",
    status: "Core Experience",
    summary:
      "Built production Django systems in Chennai across Agile teams (sizes 5–10), covering multi-exchange financial trading, fund analytics, and AI facial recognition attendance.",
    highlights: [
      "Developed multi-exchange Indian & foreign stock trading and Mutual Funds platform integrating BSE STAR MF, Vijaya, Zerodha, Stockal, Smallcase, and Accord APIs.",
      "Built NumPy and Pandas preprocessing pipelines engineering Sharpe ratios and volatility features with Matplotlib dashboard visualizations.",
      "Engineered the Django MVT facial recognition Smart Attendance Management system for distributed field resources.",
    ],
    stack: [
      "Python",
      "Django",
      "PostgreSQL",
      "AWS RDS",
      "NumPy",
      "Pandas",
      "Bootstrap",
      "Agile (Jira)",
    ],
  },
];

export const EDUCATION_AND_CERT = {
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
