export interface HeroSkillBar {
  id: string;
  name: string;
  percentage: number;
  gradientClass: string;
  glowColor: string;
}

export interface AchievementItem {
  id: string;
  text: string;
}

export interface SkillGroup {
  category:
    | "Backend Development"
    | "Frontend Development"
    | "Mobile Development"
    | "Database Management"
    | "DevOps & Deployment"
    | "Tools & Technologies";
  description: string;
  items: {
    name: string;
    detail: string;
  }[];
}

export const HERO_SKILLS: HeroSkillBar[] = [
  {
    id: "python-django",
    name: "Python & Django",
    percentage: 95,
    gradientClass: "from-[#00CFFF] to-[#006BFF]",
    glowColor: "rgba(0, 207, 255, 0.45)",
  },
  {
    id: "react-nextjs",
    name: "React & Next.js",
    percentage: 90,
    gradientClass: "from-[#7548FF] to-[#A855F7]",
    glowColor: "rgba(117, 72, 255, 0.45)",
  },
  {
    id: "flutter",
    name: "Flutter",
    percentage: 88,
    gradientClass: "from-[#06B6D4] to-[#00CFFF]",
    glowColor: "rgba(0, 207, 255, 0.45)",
  },
  {
    id: "postgresql",
    name: "PostgreSQL",
    percentage: 85,
    gradientClass: "from-[#F59E0B] to-[#F97316]",
    glowColor: "rgba(249, 115, 22, 0.45)",
  },
  {
    id: "system-design",
    name: "System Design",
    percentage: 80,
    gradientClass: "from-[#22C55E] to-[#10B981]",
    glowColor: "rgba(34, 197, 94, 0.45)",
  },
];

export const HERO_ACHIEVEMENTS: AchievementItem[] = [
  { id: "exp", text: "3+ Years Experience" },
  { id: "proj", text: "10+ Projects Delivered" },
  { id: "sat", text: "100% Client Satisfaction" },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: "Backend Development",
    description:
      "Scalable Python web architectures, ORM modeling, REST APIs, and analytical data workflows.",
    items: [
      { name: "Python", detail: "Core business logic, automation, and data pipelines" },
      { name: "Django", detail: "MVT architecture, ORM objects, auth, and enterprise apps" },
      { name: "Django REST Framework", detail: "ViewSets, serializers, permissions, and 3rd-party APIs" },
      { name: "FastAPI", detail: "Typed high-speed asynchronous API endpoints" },
      { name: "NumPy & Pandas", detail: "Financial dataset cleaning, Sharpe ratios, and volatility" },
    ],
  },
  {
    category: "Frontend Development",
    description:
      "Responsive, high-craft web interfaces, interactive 3D canvases, and clean dashboard layouts.",
    items: [
      { name: "React & Next.js", detail: "App Router, TypeScript, and SSR/SSG architectures" },
      { name: "HTML, CSS & Tailwind", detail: "Semantic markup, responsive grids, and design systems" },
      { name: "JavaScript & TypeScript", detail: "Interactive UI workflows and strongly typed state" },
      { name: "Bootstrap & jQuery", detail: "Enterprise portal layouts and dynamic DOM interfaces" },
      { name: "Three.js & GSAP", detail: "3D WebGL showcases, shaders, and scroll storytelling" },
    ],
  },
  {
    category: "Mobile Development",
    description:
      "Cross-platform mobile ecosystems and real-time backend synchronization for field & EV apps.",
    items: [
      { name: "Flutter", detail: "Cross-platform mobile interfaces connected to REST backends" },
      { name: "Mobile API Orchestration", detail: "DRF authentication, session control, and live sync" },
      { name: "Google Maps Integration", detail: "Station discovery, geolocation, and navigation overlays" },
    ],
  },
  {
    category: "Database Management",
    description:
      "Relational schema design, cloud RDS storage, real-time sync, and document stores.",
    items: [
      { name: "PostgreSQL", detail: "Normalized financial ledgers, indexing, and transactions" },
      { name: "AWS RDS", detail: "Managed PostgreSQL with file upload and preview workflows" },
      { name: "MongoDB", detail: "Flexible document collections for operational records" },
      { name: "Firebase", detail: "Real-time mobile updates and event synchronization" },
    ],
  },
  {
    category: "DevOps & Deployment",
    description:
      "Version-controlled delivery pipelines, cloud hosting, and production environment management.",
    items: [
      { name: "Git & GitHub", detail: "Branching workflows, pull requests, and release tracking" },
      { name: "Vercel", detail: "Automated CI/CD previews and production web deployments" },
      { name: "AWS Basics", detail: "Foundational cloud hosting, RDS, and environment setup" },
    ],
  },
  {
    category: "Tools & Technologies",
    description:
      "API testing, Agile project tracking, visualization tooling, and modern developer IDEs.",
    items: [
      { name: "Postman", detail: "API contract testing and third-party integration suites" },
      { name: "Agile (Jira)", detail: "Sprint planning, team leadership, and SDLC delivery" },
      { name: "Matplotlib", detail: "Quantitative fund visualizations surfaced in web dashboards" },
      { name: "VS Code, Visual Studio & Anaconda", detail: "Full-stack & Python data science toolchains" },
      { name: "Claude Code", detail: "AI-assisted engineering analysis and rapid implementation" },
    ],
  },
];
