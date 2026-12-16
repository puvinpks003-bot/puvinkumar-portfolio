export interface SkillItem {
  name: string;
  category:
    | "Backend & Frameworks"
    | "Databases"
    | "Frontend"
    | "Data & Analytics"
    | "Cloud & Tooling";
  summary: string;
}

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

export interface ArchitectureLayer {
  layer: string;
  components: string;
  notes: string;
}

export interface ProjectItem {
  id: string;
  number: string;
  slug: string;
  title: string;
  category: string;
  methodology?: string;
  teamSize?: number;
  accent: "blue" | "violet" | "cyan";
  previewImage: string;
  previewAlt: string;
  shortDescription: string;
  fullDescription: string;
  techStack: string[];
  responsibilities: string[];
  keyFeatures: string[];
  architectureOverview: ArchitectureLayer[];
}

export interface ProcessStage {
  step: string;
  title: string;
  summary: string;
  deliverables: string[];
}

export const PERSONAL_INFO = {
  name: "Puvinkumar S",
  displayFirst: "PUVINKUMAR",
  displayLast: "S",
  shortName: "PK",
  title: "Full-Stack Developer | Django Specialist",
  experienceLabel: "4 Years 10 Months",
  location: "India (Chennai · Erode)",
  intro:
    "I build scalable digital products, intelligent backend systems and powerful web applications that solve real business problems.",
  dynamicRoles: [
    "Django Specialist",
    "Full-Stack Developer",
    "Python Backend Architect",
    "Agile Team Lead & API Engineer",
  ],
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

export const SKILL_CATEGORIES = [
  "All",
  "Backend & Frameworks",
  "Databases",
  "Frontend",
  "Data & Analytics",
  "Cloud & Tooling",
] as const;

export const SKILLS: SkillItem[] = [
  {
    name: "Python",
    category: "Backend & Frameworks",
    summary: "Strong foundation in Python application architecture, business logic, and data processing.",
  },
  {
    name: "Django",
    category: "Backend & Frameworks",
    summary: "ORM object modeling, MVT architecture, modular apps, auth, and SDLC delivery.",
  },
  {
    name: "Django REST Framework",
    category: "Backend & Frameworks",
    summary: "RESTful API architecture, serializers, viewsets, permissions, and integrations.",
  },
  {
    name: "FastAPI",
    category: "Backend & Frameworks",
    summary: "High-clarity typed APIs and modern backend service endpoints.",
  },
  {
    name: "PostgreSQL",
    category: "Databases",
    summary: "Relational database modeling, querying, and production financial records.",
  },
  {
    name: "AWS RDS",
    category: "Databases",
    summary: "Managed PostgreSQL with RDS database workflows for file upload and preview.",
  },
  {
    name: "MongoDB",
    category: "Databases",
    summary: "Document-oriented database management for flexible operational data.",
  },
  {
    name: "Firebase",
    category: "Databases",
    summary: "Real-time cloud synchronization and mobile application services.",
  },
  {
    name: "HTML & CSS",
    category: "Frontend",
    summary: "Semantic markup, UX/UI structure, and responsive page layouts.",
  },
  {
    name: "JavaScript",
    category: "Frontend",
    summary: "Interactive client dashboards, visualizations, and dynamic frontend behavior.",
  },
  {
    name: "Bootstrap & jQuery",
    category: "Frontend",
    summary: "Responsive web interfaces and dynamic DOM interactions across enterprise portals.",
  },
  {
    name: "NumPy",
    category: "Data & Analytics",
    summary: "Numerical computations and array manipulations for fast financial dataset processing.",
  },
  {
    name: "Pandas",
    category: "Data & Analytics",
    summary: "Excel/CSV ingestion, dataset cleaning, merging, and group-by aggregations.",
  },
  {
    name: "Matplotlib",
    category: "Data & Analytics",
    summary: "Data visualizations integrated via frontend for risk-based fund insights.",
  },
  {
    name: "Git & GitHub",
    category: "Cloud & Tooling",
    summary: "Source code management, branching workflows, and collaborative delivery.",
  },
  {
    name: "AWS (Basics) & Vercel",
    category: "Cloud & Tooling",
    summary: "Cloud deployment fundamentals, RDS databases, and modern web hosting.",
  },
  {
    name: "Postman & Google Maps",
    category: "Cloud & Tooling",
    summary: "Third-party API testing, contract validation, and geospatial mapping integration.",
  },
  {
    name: "Agile (Jira)",
    category: "Cloud & Tooling",
    summary: "Agile sprint execution, project coordination, and team leadership.",
  },
  {
    name: "VS Code, Visual Studio & Anaconda",
    category: "Cloud & Tooling",
    summary: "Development environments for Python web systems and data science workflows.",
  },
  {
    name: "Claude Code",
    category: "Cloud & Tooling",
    summary: "AI-assisted engineering workflows for rapid analysis and implementation.",
  },
];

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
      "Delivered full-cycle Python and Django web applications including multi-role assessment platforms, REST APIs, and responsive interfaces.",
    highlights: [
      "Engineered the Online Exam Platform supporting Admin, Teacher, and Student user types with role-based access and validation.",
      "Designed PostgreSQL schemas, Django views, and Bootstrap/JavaScript interfaces aligned with client workflows.",
      "Owned end-to-end delivery from requirement gathering and API verification in Postman to deployment.",
    ],
    stack: ["Python", "Django", "PostgreSQL", "FastAPI", "Bootstrap", "JavaScript"],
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

export const PROJECTS: ProjectItem[] = [
  {
    id: "financial-trading-platform",
    number: "01",
    slug: "financial-trading-platform",
    title: "Financial Trading Platform",
    category: "FinTech · Indian & Foreign Markets",
    methodology: "Agile",
    teamSize: 7,
    accent: "blue",
    previewImage: "/projects/project-01.svg",
    previewAlt:
      "Interface preview of the Financial Trading Platform showing multi-exchange equity and mutual fund workflows",
    shortDescription:
      "Trading web and mobile platform for buying and selling Indian and foreign stocks and Mutual Funds with multi-exchange, multi-segment, and multi-user rules.",
    fullDescription:
      "A trading web and mobile application built to buy and sell Indian stocks as well as foreign stocks and invest in Mutual Funds. Capable of handling multi-exchange, multi-segment, and multi-user operations with customizable enterprise rules tailored for Indian and foreign markets.",
    techStack: [
      "Python",
      "Django",
      "PostgreSQL",
      "AWS RDS",
      "BSE STAR MF",
      "Zerodha / Stockal / Smallcase",
    ],
    responsibilities: [
      "Conducted requirement analysis and designed Django ORM objects for multi-exchange and multi-segment workflows.",
      "Implemented core business logic effectively using Python and Django for Indian and foreign market rules.",
      "Integrated third-party APIs for product info, current market status, approvals, document validation, buy/sell execution, and Mutual Funds.",
      "Connected external financial platforms including BSE STAR MF, Vijaya, Zerodha, Stockal, Smallcase, and Accord.",
      "Configured PostgreSQL with AWS RDS database support for secure file upload and document preview.",
    ],
    keyFeatures: [
      "Indian & foreign stock trading and Mutual Fund investment flows",
      "Multi-exchange, multi-segment, and multi-user architecture",
      "Customizable enterprise rules for domestic and international markets",
      "Third-party broker & fund integrations (BSE STAR MF, Zerodha, Stockal, Smallcase, Vijaya, Accord)",
    ],
    architectureOverview: [
      {
        layer: "Web & Mobile Clients",
        components: "Trading Web App & Mobile API Consumers",
        notes: "Delivers fast order workflows, market status checks, and document preview.",
      },
      {
        layer: "Application Layer",
        components: "Python & Django ORM",
        notes: "Enforces customizable enterprise trading rules across segments and user tiers.",
      },
      {
        layer: "Third-Party Integrations",
        components: "BSE STAR MF, Zerodha, Stockal, Smallcase, Vijaya, Accord",
        notes: "Handles product info, live market status, KYC/document validation, and order routing.",
      },
      {
        layer: "Database & Storage",
        components: "PostgreSQL + AWS RDS",
        notes: "Persists relational trading records alongside file upload and preview workflows.",
      },
    ],
  },
  {
    id: "financial-fund-recommendation",
    number: "02",
    slug: "financial-fund-recommendation",
    title: "Financial Fund Recommendation",
    category: "Quantitative Analytics · Train Model & Suggest Funds",
    methodology: "Agile",
    teamSize: 5,
    accent: "violet",
    previewImage: "/projects/project-02.svg",
    previewAlt:
      "Interface preview of the Financial Fund Recommendation engine displaying Sharpe ratio, volatility, and fund scoring workflows",
    shortDescription:
      "Quantitative fund processing and risk-based recommendation platform using NumPy, Pandas, Sharpe ratios, volatility features, and Matplotlib visualizations.",
    fullDescription:
      "A Python and Django analytical platform for preprocessing bulk Excel/CSV mutual fund datasets, engineering risk metrics such as Sharpe ratios and volatility for classification algorithms, and surfacing interactive risk-based fund recommendations.",
    techStack: [
      "Python",
      "Django",
      "PostgreSQL",
      "NumPy",
      "Pandas",
      "Matplotlib",
      "HTML/CSS/JS",
    ],
    responsibilities: [
      "Applied NumPy for efficient numerical computations and array manipulations across large financial datasets.",
      "Used Pandas to load Excel/CSV files, clean datasets, merge multiple sources, and run group-by aggregations on fund records.",
      "Engineered quantitative features including Sharpe ratios and volatility to prepare bulk Excel data for ML risk classification models.",
      "Designed responsive HTML/CSS/JavaScript dashboards and interactive web prototypes integrating Matplotlib charts for mutual fund metrics and risk profiles.",
    ],
    keyFeatures: [
      "Bulk Excel/CSV ingestion, cleaning, and multi-file dataset merging",
      "Feature engineering for Sharpe ratios and fund volatility",
      "Risk classification preprocessing for ML recommendation workflows",
      "Responsive HTML/CSS/JS dashboards with Matplotlib data visualizations",
    ],
    architectureOverview: [
      {
        layer: "Frontend Dashboards",
        components: "HTML, CSS, JavaScript & Matplotlib Charts",
        notes: "Visualizes mutual fund performance metrics, risk profiles, and recommendations.",
      },
      {
        layer: "Data Processing & ML Prep",
        components: "Python, NumPy & Pandas",
        notes: "Runs Excel/CSV cleaning, group-by aggregations, Sharpe ratio, and volatility calculations.",
      },
      {
        layer: "Web Application",
        components: "Django Views & Recommendation Prototype",
        notes: "Serves risk-based fund suggestions and analytical outputs to the UI.",
      },
      {
        layer: "Storage Layer",
        components: "PostgreSQL",
        notes: "Maintains fund metadata, processed records, and recommendation datasets.",
      },
    ],
  },
  {
    id: "smart-attendance-management",
    number: "03",
    slug: "smart-attendance-management",
    title: "Smart Attendance Management",
    category: "AI Facial Recognition & Workforce Monitoring",
    methodology: "Agile",
    teamSize: 10,
    accent: "cyan",
    previewImage: "/projects/project-03.svg",
    previewAlt:
      "Interface preview of Smart Attendance Management showing facial recognition check-in verification and workforce logs",
    shortDescription:
      "AI-driven facial recognition system built on Django's MVT architecture to automate attendance tracking for distributed field resources.",
    fullDescription:
      "An AI-driven facial recognition platform designed to modernize attendance tracking for field resources across diverse locations and projects. Built on Django's MVT architecture, it combines facial recognition, image processing, and transformation filters with real-time HR attendance integration.",
    techStack: [
      "Python",
      "Django (MVT)",
      "PostgreSQL",
      "Facial Recognition",
      "Image Processing",
    ],
    responsibilities: [
      "Built the web application using Django's Model-View-Template (MVT) architecture for field resource attendance tracking.",
      "Integrated facial recognition, image processing, and transformation filter workflows for identity verification.",
      "Managed real-time attendance data processing, user interaction flows, and PostgreSQL persistence.",
      "Supported seamless integration of attendance records into existing HR and workforce monitoring systems.",
    ],
    keyFeatures: [
      "AI-driven facial recognition for distributed field resources",
      "Image processing and transformation filter pipeline",
      "Django MVT real-time attendance capture and monitoring",
      "Integration-ready architecture for HR and attendance management systems",
    ],
    architectureOverview: [
      {
        layer: "Field Capture & UI",
        components: "Django MVT Templates & Verification Terminal",
        notes: "Handles field resource check-ins across diverse project locations.",
      },
      {
        layer: "Vision & Processing",
        components: "Facial Recognition & Transformation Filters",
        notes: "Processes captured images and applies transformation filters for verification.",
      },
      {
        layer: "Application Backend",
        components: "Python & Django",
        notes: "Coordinates real-time attendance rules, project mappings, and HR sync.",
      },
      {
        layer: "Database",
        components: "PostgreSQL",
        notes: "Stores field resource profiles, project sites, and verified attendance logs.",
      },
    ],
  },
  {
    id: "online-examination-platform",
    number: "04",
    slug: "online-examination-platform",
    title: "Online Examination Platform",
    category: "Freelance · Multi-Role Assessment",
    accent: "blue",
    previewImage: "/projects/project-04.svg",
    previewAlt:
      "Interface preview of the Online Examination Platform showing Admin, Teacher, and Student role modules",
    shortDescription:
      "Freelance Django and PostgreSQL online exam platform built for Admin, Teacher, and Student roles with RBAC and online validation.",
    fullDescription:
      "An end-to-end online examination platform delivered as a freelance Django project supporting three distinct user types—Admin, Teacher, and Student—with role-based access control, online validation, and interactive exam-taking workflows.",
    techStack: ["Python", "Django", "PostgreSQL", "Bootstrap", "JavaScript"],
    responsibilities: [
      "Architected and developed the online exam platform for Admin, Teacher, and Student user types.",
      "Implemented strict role-based access control (RBAC) across administrative, authoring, and candidate views.",
      "Built online validation rules and structured exam-taking modules backed by PostgreSQL.",
    ],
    keyFeatures: [
      "Three dedicated role modules: Admin, Teacher, and Student",
      "Role-based access permissions isolating platform capabilities",
      "Online validation during exam setup and submission",
      "Interactive exam-taking interface and response persistence",
    ],
    architectureOverview: [
      {
        layer: "Role Portals",
        components: "Admin, Teacher & Student Views",
        notes: "Role-tailored workflows for governance, exam authoring, and taking tests.",
      },
      {
        layer: "Access & Validation",
        components: "Django Auth, RBAC & Online Validators",
        notes: "Enforces user-type permissions and exam integrity checks.",
      },
      {
        layer: "Database",
        components: "PostgreSQL",
        notes: "Persists user roles, exam definitions, questions, and student submissions.",
      },
    ],
  },
  {
    id: "sip-infra-solar-crm",
    number: "05",
    slug: "sip-infra-solar-crm",
    title: "SIP INFRA Solar CRM",
    category: "Enterprise CRM · Sip Infra (Erode)",
    accent: "violet",
    previewImage: "/projects/project-05.svg",
    previewAlt:
      "Interface preview of SIP INFRA Solar CRM featuring lead management, sales pipeline stages, and quotation generation",
    shortDescription:
      "Solar operations CRM engineered for Sip Infra to manage lead intake, sales pipelines, quotations, and internal business workflows.",
    fullDescription:
      "A purpose-built CRM system for Sip Infra (Erode) streamlining solar project operations from initial lead management through multi-stage sales pipelines, structured quotation workflows, and cross-team handoffs.",
    techStack: ["Python", "Django", "Django REST Framework", "PostgreSQL", "JavaScript"],
    responsibilities: [
      "Developed Django backend modules for lead management, sales pipeline transitions, and quotation records.",
      "Modeled relational workflows linking customer inquiries, site specs, proposals, and follow-up tasks.",
      "Built DRF APIs and interactive UI controls supporting Sip Infra's sales and operations workflows.",
    ],
    keyFeatures: [
      "Centralized lead capture, assignment, and follow-up tracking",
      "Multi-stage solar sales pipeline visibility",
      "Structured quotation generation and status workflows",
      "Relational business workflow tracking in PostgreSQL",
    ],
    architectureOverview: [
      {
        layer: "CRM Workspace",
        components: "Pipeline Board, Lead Views & Quotation UI",
        notes: "Provides sales and operations teams with clear stage visibility.",
      },
      {
        layer: "API & Workflow Layer",
        components: "Django & Django REST Framework",
        notes: "Enforces pipeline stage rules, quotation structures, and user roles.",
      },
      {
        layer: "Database",
        components: "PostgreSQL",
        notes: "Stores leads, customer records, quotations, and activity history.",
      },
    ],
  },
  {
    id: "sip-mobility-ev-ecosystem",
    number: "06",
    slug: "sip-mobility-ev-ecosystem",
    title: "SIP MOBILITY EV Ecosystem",
    category: "EV Charging, Maps & Telemetry · Sip Infra",
    accent: "cyan",
    previewImage: "/projects/project-06.svg",
    previewAlt:
      "Interface preview of SIP MOBILITY EV Ecosystem with Google Maps charging station locator and live telemetry panels",
    shortDescription:
      "Connected EV charging ecosystem uniting mobile applications, Django REST APIs, Google Maps integration, and charger telemetry.",
    fullDescription:
      "A connected electric-vehicle charging ecosystem for SIP MOBILITY integrating Django backend services with mobile applications, Google Maps charging station discovery, and live charger telemetry workflows.",
    techStack: [
      "Python",
      "Django",
      "Django REST Framework",
      "PostgreSQL",
      "Google Maps",
      "Firebase",
    ],
    responsibilities: [
      "Engineered Django REST APIs supporting mobile application workflows, station lookup, and charging sessions.",
      "Integrated Google Maps services for charging station geolocation, discovery, and navigation.",
      "Built backend endpoints for charger telemetry ingestion and operational status synchronization.",
    ],
    keyFeatures: [
      "EV charging station discovery powered by Google Maps",
      "Mobile application integration via DRF & Firebase",
      "Charger telemetry monitoring and session state updates",
      "Unified backend orchestration across stations, chargers, and users",
    ],
    architectureOverview: [
      {
        layer: "Mobile & Ops Clients",
        components: "EV Driver Mobile Apps & Monitoring Console",
        notes: "Delivers station discovery, charging control, and live status.",
      },
      {
        layer: "Maps & Realtime Sync",
        components: "Google Maps API & Firebase",
        notes: "Powers geospatial station overlays and real-time mobile updates.",
      },
      {
        layer: "Backend & Telemetry",
        components: "Python, Django & DRF",
        notes: "Manages charging workflows, telemetry ingestion, and REST endpoints.",
      },
      {
        layer: "Storage",
        components: "PostgreSQL",
        notes: "Stores station directories, charger telemetry logs, and session records.",
      },
    ],
  },
];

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
      "Craft responsive HTML, CSS, JavaScript, Bootstrap, and jQuery interfaces that surface complex workflows clearly.",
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
