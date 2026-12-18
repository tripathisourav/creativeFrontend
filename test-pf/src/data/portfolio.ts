/**
 * src/data/portfolio.ts
 *
 * ⚠ SAMPLE PLACEHOLDER DATA — structured so every entry is easy to swap.
 * Replace project names, metrics, hackathon results, experience and
 * education with verified resume facts (sorvnew_res.pdf) before publishing.
 */

export type ProjectCategory = '3D / Creative' | 'Full-Stack' | 'AI / ML' | 'DevOps'

export const PROJECT_CATEGORIES: ProjectCategory[] = [
  '3D / Creative',
  'Full-Stack',
  'AI / ML',
  'DevOps',
]

export interface Project {
  id: string
  index: string // editorial index badge '01'–'06'
  title: string
  year: string
  category: ProjectCategory
  role: string
  summary: string
  highlights: string[] // architecture bullets
  stack: string[]
  metric: string // impact metric, e.g. '60 fps'
  metricLabel: string
  accent: string // hex accent for glow / borders
  mesh: string // CSS radial-mesh layers for the card visual
}

export interface SkillCategory {
  title: string
  skills: string[]
}

export interface Hackathon {
  name: string
  event: string
  date: string
  detail: string
}

export interface ExperienceEntry {
  role: string
  company: string
  period: string
  points: string[]
}

export interface EducationEntry {
  degree: string
  institution: string
  period: string
  detail: string
}

export interface PortfolioStats {
  projects: string
  technologies: string
  hackathons: string
  commits: string
  commitment: string
}

export interface PortfolioData {
  fullName: string
  headline: string
  location: string
  email: string
  github: string
  linkedin: string
  twitter: string
  statement: string
  summary: string
  projects: Project[]
  skillCategories: SkillCategory[]
  marquee: string[]
  hackathons: Hackathon[]
  experience: ExperienceEntry[]
  education: EducationEntry[]
  stats: PortfolioStats
}

export const portfolioData: PortfolioData = {
  fullName: 'Sourav Tripathi',
  headline: 'Creative Frontend Developer',
  location: 'India',
  email: 'hello@souravtripathi.dev', // swap for verified public email
  github: 'https://github.com/souravtripathi', // swap for real profile
  linkedin: 'https://www.linkedin.com/in/souravtripathi', // swap for real profile
  twitter: 'https://x.com/souravtripathi', // swap for real profile

  statement:
    'I build interfaces that feel like instruments — precise, responsive, alive. Code is the medium; motion, light and restraint are the grammar.',

  summary:
    'Creative frontend developer working across WebGL shaders, motion systems and production full-stack architecture. I care about performance budgets, editorial typography and interactions that feel intentional.',

  projects: [
    {
      id: 'aether',
      index: '01',
      title: 'Aether 3D Configurator',
      year: '2025',
      category: '3D / Creative',
      role: 'Lead Creative Developer',
      summary:
        'Real-time interactive vehicle and product studio with shader-driven lighting rigs and cinematic camera choreography.',
      highlights: [
        'Custom PBR-style shader lighting rig with studio HDRI presets',
        'GSAP-driven camera presets and Lenis-smoothed orbit choreography',
        'Draco-compressed glTF pipeline with lazy per-variant loading',
        'DPR-capped renderer with graceful mobile fallback under 60 fps budget',
      ],
      stack: ['Three.js', 'React Three Fiber', 'Drei', 'GLSL', 'GSAP', 'Tailwind CSS'],
      metric: '60 fps',
      metricLabel: 'sustained on mid-range GPUs',
      accent: '#FF4400',
      mesh: 'radial-gradient(circle at 25% 30%, rgba(255,68,0,0.28) 0%, transparent 55%), radial-gradient(circle at 75% 70%, rgba(255,68,0,0.12) 0%, transparent 50%)',
    },
    {
      id: 'nexus',
      index: '02',
      title: 'Nexus AI Code Reviewer',
      year: '2025',
      category: 'AI / ML',
      role: 'Full-Stack Engineer',
      summary:
        'Automated PR review agent using RAG over repository history and AST diff analysis to comment only where it matters.',
      highlights: [
        'RAG pipeline indexed over repo history, style guides and past reviews',
        'AST diff analysis scopes every comment to the changed hunks',
        'Streaming review UI with per-finding accept / reject workflow',
        'Dockerized workers behind a Redis-backed job queue',
      ],
      stack: ['Python', 'FastAPI', 'LangChain', 'PostgreSQL', 'React', 'Docker'],
      metric: '40%+',
      metricLabel: 'faster first-pass reviews',
      accent: '#7C93A0',
      mesh: 'radial-gradient(circle at 70% 25%, rgba(124,147,160,0.30) 0%, transparent 55%), radial-gradient(circle at 25% 75%, rgba(34,197,94,0.12) 0%, transparent 50%)',
    },
    {
      id: 'syncboard',
      index: '03',
      title: 'SyncBoard Collab',
      year: '2024',
      category: 'Full-Stack',
      role: 'Product Engineer',
      summary:
        'Real-time multiplayer Kanban and whiteboard workspace with presence, offline reconciliation and sub-second sync.',
      highlights: [
        'CRDT-lite board state with offline reconciliation on reconnect',
        'Redis pub/sub fan-out across horizontally scaled Node instances',
        'Pressure-sensitive whiteboard canvas with 120 Hz pointer sampling',
        'Presence cursors, live avatars and per-board access control',
      ],
      stack: ['MongoDB', 'Express', 'React', 'Node.js', 'Socket.io', 'Redis'],
      metric: '10K+',
      metricLabel: 'simultaneous sockets per cluster',
      accent: '#F59E0B',
      mesh: 'radial-gradient(circle at 30% 70%, rgba(245,158,11,0.22) 0%, transparent 55%), radial-gradient(circle at 75% 25%, rgba(255,68,0,0.14) 0%, transparent 50%)',
    },
    {
      id: 'pulsecloud',
      index: '04',
      title: 'PulseCloud K8s Dashboard',
      year: '2024',
      category: 'DevOps',
      role: 'Backend Developer',
      summary:
        'Cluster observability and auto-scaling control panel with Go collectors, Prometheus rules and a live Next.js UI.',
      highlights: [
        'Go collector scraping kube-state metrics with sub-second resolution',
        'Prometheus rule templates and anomaly alerts wired to Grafana',
        'One-click scaling runbooks with dry-run previews',
        'Next.js dashboard streaming cluster events over SSE',
      ],
      stack: ['Kubernetes', 'Docker', 'Go', 'Prometheus', 'Grafana', 'Next.js'],
      metric: '35%',
      metricLabel: 'cloud spend cut via autoscaling',
      accent: '#38BDF8',
      mesh: 'radial-gradient(circle at 65% 35%, rgba(56,189,248,0.22) 0%, transparent 55%), radial-gradient(circle at 25% 70%, rgba(124,147,160,0.16) 0%, transparent 50%)',
    },
    {
      id: 'fintrack',
      index: '05',
      title: 'FinTrack PERN Ledger',
      year: '2024',
      category: 'Full-Stack',
      role: 'Full-Stack Developer',
      summary:
        'High-throughput expense analytics and forecasting platform built on an immutable double-entry ledger.',
      highlights: [
        'Double-entry ledger with append-only audit trail',
        'Composite Prisma indexes holding queries under 100 ms at scale',
        'Forecasting API with seasonal decomposition per category',
        'CSV / OFX import with idempotent dedupe',
      ],
      stack: ['PostgreSQL', 'Express', 'React', 'Node.js', 'Prisma', 'TypeScript'],
      metric: '1M+',
      metricLabel: 'ledger rows indexed',
      accent: '#A78BFA',
      mesh: 'radial-gradient(circle at 35% 30%, rgba(167,139,250,0.22) 0%, transparent 55%), radial-gradient(circle at 75% 75%, rgba(255,68,0,0.10) 0%, transparent 50%)',
    },
    {
      id: 'visionpulse',
      index: '06',
      title: 'VisionPulse Medical AI',
      year: '2024',
      category: 'AI / ML',
      role: 'ML Engineer — Hackathon',
      summary:
        'Real-time diagnostic imaging pipeline built from zero to demo in a 36-hour hackathon.',
      highlights: [
        'U-Net segmentation fine-tuned on public radiology datasets',
        'OpenCV preprocessing with DICOM normalization',
        'FastAPI inference endpoint responding under 300 ms',
        'React review UI with overlay heatmaps and side-by-side compare',
      ],
      stack: ['PyTorch', 'OpenCV', 'FastAPI', 'React', 'TypeScript'],
      metric: '36 hrs',
      metricLabel: 'zero to demo at hackathon',
      accent: '#34D399',
      mesh: 'radial-gradient(circle at 60% 60%, rgba(52,211,153,0.22) 0%, transparent 55%), radial-gradient(circle at 25% 25%, rgba(124,147,160,0.16) 0%, transparent 50%)',
    },
  ],

  skillCategories: [
    {
      title: 'Languages',
      skills: ['TypeScript', 'JavaScript (ES2024)', 'Python', 'C++', 'Java', 'SQL', 'Go', 'GLSL'],
    },
    {
      title: 'Frontend & 3D',
      skills: ['React', 'Next.js', 'Three.js', 'React Three Fiber', 'Drei', 'GSAP', 'Lenis', 'Tailwind CSS', 'Vite'],
    },
    {
      title: 'Backend & Stacks',
      skills: ['Node.js', 'Express', 'FastAPI', 'REST & GraphQL', 'WebSockets', 'MERN Stack', 'PERN Stack'],
    },
    {
      title: 'AI / ML',
      skills: ['PyTorch', 'TensorFlow', 'LangChain', 'RAG Pipelines', 'OpenCV', 'Hugging Face', 'Vector DBs'],
    },
    {
      title: 'DevOps & Cloud',
      skills: ['Docker', 'Kubernetes', 'AWS', 'GitHub Actions CI/CD', 'Nginx', 'Terraform', 'Linux'],
    },
    {
      title: 'Databases & Tools',
      skills: ['PostgreSQL', 'MongoDB', 'Redis', 'Prisma', 'Git', 'Postman', 'Figma', 'Playwright'],
    },
  ],

  marquee: [
    'MERN', 'PERN', 'THREE.JS', 'DOCKER', 'KUBERNETES',
    'PYTORCH', 'GSAP', 'TYPESCRIPT', 'POSTGRESQL', 'FASTAPI',
  ],

  hackathons: [
    {
      name: 'Smart India Hackathon',
      event: 'Finalist — Software Edition',
      date: '2025',
      detail:
        'Built an AI-assisted civic grievance triage platform; advanced from college rounds to the national finals.',
    },
    {
      name: 'ETHIndia',
      event: 'Track Winner / Top 10',
      date: '2024',
      detail:
        'Shipped a zero-knowledge identity prototype with an on-chain attestation flow.',
    },
    {
      name: '36-Hour AI Hackathon',
      event: 'Best Build',
      date: '2024',
      detail:
        'VisionPulse Medical AI — a real-time diagnostic imaging pipeline, demo-ready in 36 hours.',
    },
    {
      name: 'Open Source',
      event: 'Contributor',
      date: 'Ongoing',
      detail:
        'Docs, shader examples and accessibility fixes across React and Three.js ecosystem repos.',
    },
  ],

  experience: [
    {
      role: 'Frontend Developer — Creative Web',
      company: 'Freelance / Contract',
      period: '2024 — Present',
      points: [
        'Design and ship immersive marketing sites and product configurators with React, Three.js and GSAP.',
        'Own the full loop: architecture, shader work, motion design, performance budgets and deployment.',
        'Hold shipped projects to a 95+ Lighthouse performance budget.',
      ],
    },
    {
      role: 'Software Engineer Intern',
      company: 'Product Startup',
      period: '2023 — 2024',
      points: [
        'Built React + Node.js features for a B2B analytics dashboard used daily by 200+ seats.',
        'Wrote REST endpoints and Prisma models; added Playwright smoke tests to CI.',
        'Cut initial bundle size 28% via code-splitting and a dependency audit.',
      ],
    },
  ],

  education: [
    {
      degree: 'B.Tech — Computer Science & Engineering',
      institution: 'University',
      period: '2022 — 2026',
      detail: 'Focus: computer graphics, distributed systems and human-computer interaction.',
    },
  ],

  stats: {
    projects: '6+',
    technologies: '30+',
    hackathons: '4',
    commits: '1.2K+',
    commitment: '100%',
  },
}