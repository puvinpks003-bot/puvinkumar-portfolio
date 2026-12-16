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
  githubUrl?: string;
  liveUrl?: string;
}

export const PROJECTS: ProjectItem[] = [
  {
    id: "sip-infra-solar-crm",
    number: "01",
    slug: "sip-infra-solar-crm",
    title: "SIP INFRA Solar CRM",
    category: "Enterprise CRM · Sip Infra (Erode)",
    accent: "blue",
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
    githubUrl: "https://github.com/puvinpks003-bot/crm-sipinfra",
  },
  {
    id: "sip-mobility-ev-ecosystem",
    number: "02",
    slug: "sip-mobility-ev-ecosystem",
    title: "SIP Mobility EV Ecosystem",
    category: "EV Charging, Maps & Telemetry · Sip Infra",
    accent: "cyan",
    previewImage: "/projects/project-06.svg",
    previewAlt:
      "Interface preview of SIP Mobility EV Ecosystem with Google Maps charging station locator and live telemetry panels",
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
    githubUrl: "https://github.com/puvinpks003-bot/sip_mobility",
  },
  {
    id: "sg-one-polling-application",
    number: "03",
    slug: "sg-one-polling-application",
    title: "SG ONE Company Polling Application",
    category: "Enterprise Web App · Interactive Voting",
    accent: "blue",
    previewImage: "/projects/project-07.svg",
    previewAlt:
      "Interface preview of SG ONE Company Polling Application showing live ballot choices and real-time tally breakdown",
    shortDescription:
      "Internal company polling platform built with TypeScript and Next.js for structured ballots, access control, and real-time result tallies.",
    fullDescription:
      "A modern organizational polling application developed for internal company decision-making—enabling administrators to publish structured polls, enforce single-vote rules, and display real-time vote breakdowns cleanly.",
    techStack: ["TypeScript", "Next.js", "React", "Tailwind CSS", "REST APIs"],
    responsibilities: [
      "Architected full-stack poll creation, ballot submission, and result tallying flows in TypeScript.",
      "Built responsive voting interfaces with clear option selection states and live percentage bars.",
      "Implemented single-vote validation and role-scoped administrative poll controls.",
    ],
    keyFeatures: [
      "Interactive organizational poll creation and management",
      "Single-ballot validation preventing duplicate voting",
      "Live vote tally visualization with percentage breakdowns",
      "Clean, mobile-responsive employee voting experience",
    ],
    architectureOverview: [
      {
        layer: "Frontend Interface",
        components: "Next.js, React & TypeScript",
        notes: "Renders interactive poll cards, ballot forms, and real-time tally charts.",
      },
      {
        layer: "API & Validation",
        components: "Route Handlers & Vote Guard",
        notes: "Validates active poll windows and prevents duplicate submissions.",
      },
      {
        layer: "Deployment",
        components: "Vercel",
        notes: "Hosted with automated GitHub CI/CD builds.",
      },
    ],
    githubUrl: "https://github.com/puvinpks003-bot/polling-app",
  },
  {
    id: "viddownloader",
    number: "04",
    slug: "viddownloader",
    title: "VidDownloader",
    category: "Python Media Utility · Stream Extraction",
    accent: "violet",
    previewImage: "/projects/project-08.svg",
    previewAlt:
      "Interface preview of VidDownloader showing video URL parsing, resolution selection, and audio extraction",
    shortDescription:
      "Python-powered video and audio download utility supporting URL metadata parsing, resolution selection, and stream extraction.",
    fullDescription:
      "A clean Python media processing and download tool built to inspect video URLs, present available video/audio streams across resolutions, and reliably save or extract audio tracks with progress tracking.",
    techStack: ["Python", "Media Stream Parsing", "FFmpeg / Muxing", "CLI & Web"],
    responsibilities: [
      "Built Python URL parsing and stream metadata inspection pipelines.",
      "Implemented format selection across HD video streams and audio-only extraction.",
      "Added structured progress feedback and resilient download error handling.",
    ],
    keyFeatures: [
      "Automatic video metadata and thumbnail extraction",
      "Multi-resolution MP4 stream selection (1080p, 720p, audio-only)",
      "Direct audio track extraction workflow",
      "Clean download progress and status reporting",
    ],
    architectureOverview: [
      {
        layer: "Input & Resolution",
        components: "Python URL Resolver",
        notes: "Validates media URLs and fetches available stream formats.",
      },
      {
        layer: "Processing Pipeline",
        components: "Stream Selector & Audio Extractor",
        notes: "Downloads selected media streams and handles muxing cleanly.",
      },
    ],
    githubUrl: "https://github.com/puvinpks003-bot/youtube-vid-download",
  },
  {
    id: "financial-trading-platform",
    number: "05",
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
    number: "06",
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
    number: "07",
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
    number: "08",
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
];
