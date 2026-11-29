import type { PillarKey, PortfolioProject } from '../utils/portfolioLogic';

export const PROFILE = {
  fullName: 'Muodili Sopuluchukwu Jesse',
  shortName: 'Jesse Modric',
  handle: '@modricjesse',
  email: 'modricjesse@gmail.com',
  portraitUrl: '/assets/aistudio/358A9272_53ee06e1.jpg',
  locationLine: 'Enugu → Lagos (Dec 2026)',
  eyebrow: 'Builder · AI Educator · Web3 Strategist',
  headlineTop: 'Building what’s next.',
  headlineAccent: 'Making it make sense.',
  lead: 'I’m Muodili Sopuluchukwu Jesse (Jesse Modric) — a Computer Science graduate, NVIDIA DLI Certified Instructor, and Busha Web3 Educator. I ship clean web products, run applied AI workshops, and turn complex DeFi & blockchain systems into clear, human narratives.',
  socials: [
    { label: 'GitHub', href: 'https://github.com/Modricjesse' },
    { label: 'X (@Modricjesse)', href: 'https://x.com/Modricjesse' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/modricjesse/' },
    { label: 'Instagram', href: 'https://www.instagram.com/modricjesse/' },
    { label: 'Rudani App', href: 'https://rudani.vercel.app' },
  ],
  certifications: [
    'NVIDIA DLI Instructor',
    'AWS AI & ML',
    'Cybersecurity',
    'Python Programming',
    'Digital Marketing',
    'Graphic Design',
  ],
};

export interface HeroPillar {
  pillar: PillarKey;
  title: string;
  description: string;
}

export const HERO_PILLARS: HeroPillar[] = [
  {
    pillar: 'build',
    title: 'Software & Frontend',
    description: 'React, TypeScript, Python, SQL — shipped via Antigravity IDE & Vercel',
  },
  {
    pillar: 'ai',
    title: 'AI & Deep Learning',
    description: 'NVIDIA DLI Certified Instructor · RAG, multimodal agents & workshops',
  },
  {
    pillar: 'web3',
    title: 'Web3 & Strategy',
    description: 'Busha educator · BTC, ETH, SOL, CoW DAO, 0G Labs, Pharos & copywriting',
  },
];

export interface ExpertiseItem {
  number: string;
  pillar: PillarKey;
  label: string;
  title: string;
  description: string;
}

export const EXPERTISE_ITEMS: ExpertiseItem[] = [
  {
    number: '01',
    pillar: 'build',
    label: 'Build · Software & Frontend',
    title: 'Web apps & rapid prototypes',
    description:
      'Responsive, mobile-first applications built with HTML, CSS, JavaScript, React, TypeScript, Python, and SQL — shipped cleanly from Antigravity IDE and GitHub to Vercel.',
  },
  {
    number: '02',
    pillar: 'ai',
    label: 'Teach · AI & Computing',
    title: 'NVIDIA DLI & technical workshops',
    description:
      'Hands-on instruction across Python, deep learning, Retrieval-Augmented Generation (RAG), multimodal AI agents, and accelerated data science with RunTechSpace and university cohorts.',
  },
  {
    number: '03',
    pillar: 'web3',
    label: 'Connect · Web3 Strategy',
    title: 'Ecosystem education & market intel',
    description:
      'Educational X threads, market recaps, crypto-security awareness, and onboarding campaigns for Busha — tracking BTC, ETH, SOL, XLM, CoW DAO, 0G Labs, SoSoValue, and Pharos.',
  },
  {
    number: '04',
    pillar: 'web3',
    label: 'Narrate · Copy & Content',
    title: 'Technical writing & ghostwriting',
    description:
      'Sharp hooks, conversion copywriting, product explainers, and beginner mentorship in no-code and creative tech — turning dense specs into stories that convert.',
  },
];

export const SELECTED_PROJECTS: PortfolioProject[] = [
  {
    id: 'rudani',
    numberLabel: '01',
    category: 'Frontend & Web Application',
    title: 'Rudani — Deployed web prototype',
    summary:
      'A custom web application built around mobile-first layouts, clean user flows, and interactive frontend state. Developed end-to-end in Antigravity IDE with GitHub version control and deployed live on Vercel.',
    details:
      'Designed and engineered from scratch to validate responsive interaction patterns, modular React/TypeScript UI state, and fast Vercel edge delivery.',
    deliverables: [
      'Mobile-first component system with TypeScript state management',
      'End-to-end build pipeline in Antigravity IDE and GitHub',
      'Production deployment and continuous preview workflow on Vercel',
    ],
    pillars: ['build'],
    tags: ['HTML5', 'CSS3', 'JavaScript', 'React', 'TypeScript', 'Vercel'],
    date: '2026-09-15',
    yearLabel: 'Sep 2026',
    statusLabel: 'Live deployment',
    linkLabel: 'Open Rudani.vercel.app',
    linkHref: 'https://rudani.vercel.app',
    isExternal: true,
  },
  {
    id: 'hybrid-hub',
    numberLabel: '02',
    category: 'Hybrid Identity & Web Hub',
    title: 'Custom portfolio replacing Linktree',
    summary:
      'A bespoke, single-destination personal platform uniting software prototypes, AI workshop credentials, Busha threads, and social profiles — giving recruiters and founders instant signal without third-party link-in-bio clutter.',
    details:
      'Now upgraded into a full-stack hybrid portfolio backed by PostgreSQL and Google Sign-In so visitors can filter by discipline, endorse collaborations, and submit tracked inquiries.',
    deliverables: [
      'Interactive Hybrid Lens Switcher across Dev, AI, and Web3 tracks',
      'Cloud SQL PostgreSQL persistence for inquiries and endorsements',
      'Google Sign-In authentication via Firebase Auth and Admin verification',
    ],
    pillars: ['build', 'web3'],
    tags: ['Hybrid UX', 'React', 'Cloud SQL', 'Firebase Auth', 'Vercel'],
    date: '2026-11-20',
    yearLabel: 'Nov 2026',
    statusLabel: 'Interactive full-stack hub',
    linkLabel: 'Explore Expertise',
    linkHref: '/expertise',
    isExternal: false,
  },
  {
    id: 'unn-thesis',
    numberLabel: '03',
    category: 'HealthTech & Blockchain Thesis',
    title: 'Blockchain-integrated online hospital',
    summary:
      'B.Sc. Computer Science thesis at UNN: “Design and Integration of Blockchain into an Online Hospital for Communicable Diseases.” Architected around tamper-evident medical records, permissioned access, and digital case-reporting workflows.',
    details:
      'Investigated how cryptographic audit trails and role-scoped clinical permissions improve data integrity and rapid epidemiological reporting in communicable-disease care.',
    deliverables: [
      'Tamper-evident patient record architecture with permissioned SQL + ledger flow',
      'Role-scoped clinical access design for doctors, labs, and public health officers',
      'Full B.Sc. Computer Science defense at University of Nigeria, Nsukka',
    ],
    pillars: ['build'],
    tags: ['Blockchain', 'SQL', 'Access Control', 'HealthTech', 'UNN Thesis'],
    date: '2024-07-10',
    yearLabel: 'Jul 2024',
    statusLabel: 'Academic research',
    linkLabel: 'Request thesis brief',
    linkHref: '/collaborate?topic=build',
    isExternal: false,
  },
  {
    id: 'busha-web3',
    numberLabel: '04',
    category: 'Web3 Strategy & Education',
    title: 'Busha & ecosystem campaigns',
    summary:
      'High-retention X threads, crypto-security awareness campaigns, market summaries, and onboarding copy covering self-custody, Naira on/off-ramping, DEX aggregation, and decentralized AI infrastructure across Busha, CoW DAO, 0G Labs, SoSoValue, and Pharos.',
    details:
      'Bridging the gap between complex protocol mechanics and everyday African crypto users through clear visual breakdowns, security hygiene guides, and actionable market recaps.',
    deliverables: [
      'Self-custody & Naira on/off-ramping educational series for Busha',
      'Protocol deep-dives covering CoW DAO, 0G Labs, SoSoValue, and Pharos',
      'Crypto-security awareness campaigns and product onboarding copy',
    ],
    pillars: ['web3'],
    tags: ['Busha', 'BTC · ETH · SOL · XLM', 'CoW DAO', '0G Labs', 'SoSoValue', 'Pharos'],
    date: '2026-10-01',
    yearLabel: 'Oct 2026',
    statusLabel: 'Threads & strategy',
    linkLabel: 'Read on X',
    linkHref: 'https://x.com/Modricjesse',
    isExternal: true,
  },
  {
    id: 'nvidia-dli',
    numberLabel: '05',
    category: 'AI Instruction & Advocacy',
    title: 'NVIDIA DLI & RunTechSpace workshops',
    summary:
      'University deep-learning workshops, lab walkthroughs, and curriculum delivery alongside fellow NVIDIA DLI instructors and RunTechSpace — covering Retrieval-Augmented Generation (RAG), multimodal AI agents, and GPU-accelerated data science.',
    details:
      'Facilitating practical technical sessions that help students and developers move from theoretical ML concepts to working RAG pipelines and multimodal applications.',
    deliverables: [
      'NVIDIA DLI certified deep-learning lab facilitation and Q&A mentoring',
      'Applied RAG & multimodal agent architecture walkthroughs with RunTechSpace',
      'Beginner-friendly Python and GPU-accelerated data science onboarding',
    ],
    pillars: ['ai'],
    tags: ['NVIDIA DLI', 'RunTechSpace', 'RAG', 'Multimodal Agents', 'Python'],
    date: '2025-11-12',
    yearLabel: 'Nov 2025',
    statusLabel: 'Workshops & labs',
    linkLabel: 'LinkedIn updates',
    linkHref: 'https://www.linkedin.com/in/modricjesse/',
    isExternal: true,
  },
  {
    id: 'copy-mentorship',
    numberLabel: '06',
    category: 'Writing & Talent Mentorship',
    title: 'Conversion copy & no-code mentoring',
    summary:
      'Ghostwriting, product positioning, and technical documentation paired with hands-on mentorship helping beginners break into creative tech, no-code workflows, and digital storytelling.',
    details:
      'Partnering with founders and emerging talent to sharpen product messaging, structure clear documentation, and build practical career momentum in tech.',
    deliverables: [
      'Founder ghostwriting and conversion-focused landing page positioning',
      'Technical explainers that translate engineering specs for non-technical buyers',
      '1-on-1 no-code and creative tech onboarding for early-stage learners',
    ],
    pillars: ['web3', 'ai'],
    tags: ['Copywriting', 'Ghostwriting', 'Technical Writing', 'Mentorship'],
    date: '2025-05-18',
    yearLabel: 'May 2025',
    statusLabel: 'Available for collabs',
    linkLabel: 'Book a project',
    linkHref: '/collaborate',
    isExternal: false,
  },
  {
    id: 'runtechspace-rag',
    numberLabel: '07',
    category: 'Applied AI & Curriculum',
    title: 'RunTechSpace RAG & Agent Playbook',
    summary:
      'Hands-on Retrieval-Augmented Generation curriculum, vector indexing walkthroughs, and multimodal agent lab exercises built for Nigerian university AI cohorts.',
    details:
      'Structured progressive labs covering document chunking, embedding trade-offs, grounded citation prompts, and latency-aware LLM orchestration.',
    deliverables: [
      'Step-by-step RAG evaluation checklist for student developer teams',
      'Multimodal agent tool-calling lab demos with Python',
      'Cohort facilitation templates co-delivered with RunTechSpace',
    ],
    pillars: ['ai', 'build'],
    tags: ['RAG', 'Python', 'Vector Search', 'RunTechSpace', 'NVIDIA DLI'],
    date: '2026-08-22',
    yearLabel: 'Aug 2026',
    statusLabel: 'Workshop curriculum',
    linkLabel: 'Explore AI Lab',
    linkHref: '/ai-lab',
    isExternal: false,
  },
  {
    id: 'cow-dao-explainer',
    numberLabel: '08',
    category: 'DeFi & Protocol Education',
    title: 'CoW DAO Batch Auctions & MEV Guide',
    summary:
      'Accessible visual thread series and technical breakdown demystifying intent-based trading, solver competition, and MEV protection for everyday DeFi participants.',
    details:
      'Translated complex CoW Protocol solver mechanics and coincidence-of-wants order matching into concise diagrams and actionable safety takeaways.',
    deliverables: [
      'High-retention educational X thread breakdown on MEV protection',
      'Visual comparison of traditional AMMs vs intent-based batch auctions',
      'Plain-English onboarding glossary for new DeFi users',
    ],
    pillars: ['web3'],
    tags: ['CoW DAO', 'DeFi', 'MEV', 'Web3 Copywriting'],
    date: '2026-07-14',
    yearLabel: 'Jul 2026',
    statusLabel: 'Ecosystem education',
    linkLabel: 'Open Web3 Hub',
    linkHref: '/web3-hub',
    isExternal: false,
  },
  {
    id: 'zero-g-pharos-briefs',
    numberLabel: '09',
    category: 'Decentralized AI & L1 Strategy',
    title: '0G Labs & Pharos L1 Deep-Dives',
    summary:
      'Research briefs and community-ready explainers covering modular AI data availability on 0G Labs, SoSoValue market intelligence, and Pharos high-throughput L1 primitives.',
    details:
      'Synthesized whitepapers, testnet milestones, and developer tooling updates into clear narratives for builders and analysts tracking modular Web3 × AI.',
    deliverables: [
      'Modular DA and decentralized AI storage overview for 0G Labs',
      'Market metrics synthesis inspired by SoSoValue research flows',
      'Developer-facing narrative positioning for Pharos ecosystem updates',
    ],
    pillars: ['web3', 'ai'],
    tags: ['0G Labs', 'Pharos', 'SoSoValue', 'Modular AI', 'Research'],
    date: '2026-06-05',
    yearLabel: 'Jun 2026',
    statusLabel: 'Research & threads',
    linkLabel: 'Open Web3 Hub',
    linkHref: '/web3-hub',
    isExternal: false,
  },
  {
    id: 'busha-security-playbook',
    numberLabel: '10',
    category: 'Crypto Security & Onboarding',
    title: 'Self-Custody & Naira Rails Playbook',
    summary:
      'Practical crypto-security awareness series and onboarding flows produced for Busha — helping users avoid wallet drainer scams, verify addresses, and off-ramp safely.',
    details:
      'Built straightforward, panic-free educational checklists covering hardware/software wallet hygiene, phishing detection, and BTC/ETH/SOL/XLM transfers.',
    deliverables: [
      'Anti-phishing and approval-revocation quick-reference guide',
      'Clear Naira on/off-ramp UX copy reducing first-time transfer anxiety',
      'Multi-chain safety comparison across BTC, ETH, SOL, and XLM',
    ],
    pillars: ['web3'],
    tags: ['Busha', 'Cybersecurity', 'Self-Custody', 'Onboarding'],
    date: '2026-04-19',
    yearLabel: 'Apr 2026',
    statusLabel: 'Security series',
    linkLabel: 'Test security check',
    linkHref: '/web3-hub',
    isExternal: false,
  },
  {
    id: 'digital-dreams-python',
    numberLabel: '11',
    category: 'Computing & Python Track',
    title: 'Digital Dreams Python Foundations',
    summary:
      'Beginner-to-builder Python and computing curriculum taught at Digital Dreams Academy — taking first-time coders from control flow and data structures to small CLI tools.',
    details:
      'Designed project-first weekly assignments, live debugging walkthroughs, and foundational SQL exercises so students gain confidence writing real code early.',
    deliverables: [
      '8-week practical Python syllabus with weekly mini-projects',
      'Debugging checklists and foundational algorithmic problem sets',
      'One-on-one code reviews preparing students for technical tracks',
    ],
    pillars: ['ai', 'build'],
    tags: ['Python', 'Teaching', 'Algorithms', 'Digital Dreams'],
    date: '2025-02-11',
    yearLabel: 'Feb 2025',
    statusLabel: 'Academy curriculum',
    linkLabel: 'Book workshop',
    linkHref: '/collaborate',
    isExternal: false,
  },
  {
    id: 'school-compliance-ops',
    numberLabel: '12',
    category: 'Operations & Data Systems',
    title: 'Institutional Compliance & Audit Flow',
    summary:
      'Structured operational workflow and relational audit schema built to streamline institutional compliance checklists, record accuracy, and reporting cycles.',
    details:
      'Applied SQL normalization and clear process standards from compliance management to turn manual paper logs into trackable, verifiable audit trails.',
    deliverables: [
      'Normalized PostgreSQL / SQL schema for compliance audit checkpoints',
      'Role-based verification rules minimizing manual reporting errors',
      'Executive summary templates for fast monthly compliance sign-off',
    ],
    pillars: ['build'],
    tags: ['SQL', 'PostgreSQL', 'Operations', 'Compliance'],
    date: '2025-09-08',
    yearLabel: 'Sep 2025',
    statusLabel: 'Operations system',
    linkLabel: 'Estimate a system',
    linkHref: '/playground',
    isExternal: false,
  },
];

export interface ToolkitItem {
  pillar: PillarKey;
  category: string;
  tools: string;
}

export const TOOLKIT_ITEMS: ToolkitItem[] = [
  { pillar: 'build', category: 'Frontend', tools: 'HTML5 · CSS3 · JavaScript' },
  { pillar: 'build', category: 'App Frameworks', tools: 'React · TypeScript' },
  { pillar: 'build', category: 'Backend & Data', tools: 'Python · SQL · PostgreSQL' },
  { pillar: 'build', category: 'Dev Workflow', tools: 'Antigravity IDE · GitHub · Vercel' },
  { pillar: 'ai', category: 'AI & Deep Learning', tools: 'NVIDIA DLI · RAG · Multimodal Agents' },
  { pillar: 'ai', category: 'Cloud & Security', tools: 'AWS AI/ML · Cybersecurity' },
  { pillar: 'web3', category: 'Web3 Protocols', tools: 'Busha · CoW DAO · 0G Labs · Pharos' },
  { pillar: 'web3', category: 'Narrative & Design', tools: 'Copywriting · Graphic Design · Marketing' },
];

export interface JourneyItem {
  period: string;
  title: string;
  summary: string;
}

export const JOURNEY_ITEMS: JourneyItem[] = [
  {
    period: 'Dec 2026 — Next',
    title: 'Relocating to Lagos · Two-Year Training & Study Program',
    summary:
      'Transitioning from Enugu State (Nsukka / New GRA) to Lagos in December 2026 to begin an intensive two-year training and study program — expanding engineering, AI, and product work in Nigeria’s largest tech hub.',
  },
  {
    period: 'Web3 · Current',
    title: 'Content Contributor & Web3 Educator — Busha',
    summary:
      'Producing educational X threads, market recaps, crypto-security awareness campaigns, and product onboarding narratives bridging everyday Nigerian users and global Web3 rails.',
  },
  {
    period: 'AI Instruction',
    title: 'NVIDIA DLI Certified Instructor & RunTechSpace Collaborator',
    summary:
      'Co-delivering university AI and deep-learning workshops covering accelerated data science, RAG architectures, and multimodal agents.',
  },
  {
    period: 'Operations · To Dec 2026',
    title: 'School Compliance Officer',
    summary:
      'Managing institutional operations, process standards, and compliance workflows (concluding tenure in December 2026 ahead of the Lagos move).',
  },
  {
    period: 'Teaching',
    title: 'Computer Instructor & Python Programmer — Digital Dreams Academy',
    summary:
      'Taught foundational computing and Python programming, mentoring beginners into practical builders.',
  },
  {
    period: 'Education',
    title: 'B.Sc. Computer Science — University of Nigeria, Nsukka (UNN)',
    summary:
      'Core training in algorithms, databases, and systems; final-year thesis focused on blockchain integration into an online hospital for communicable diseases.',
  },
];

export const BEYOND_ITEMS = [
  {
    label: 'Football & Combat Sport',
    title: 'Football stats & combat sport',
    description:
      'Closely following European & international football (Yamal, Mbappé, Haaland, Messi, Ronaldo, Ballon d’Or & Premier League metrics), alongside badminton and UFC.',
  },
  {
    label: 'Culinary Craft',
    title: 'Hands-on kitchen lab',
    description:
      'Cooking from scratch, tweaking spices, and treating recipe experiments with the same curiosity I bring to debugging.',
  },
  {
    label: 'Community & Outreach',
    title: 'Uhere circles & outreach',
    description:
      'Grassroots community organizing in Uhere and monthly charity outreach to hospitals, unhoused individuals, and orphanages — plus eyeing World Youth Day Seoul 2027.',
  },
];
