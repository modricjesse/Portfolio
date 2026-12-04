import type { PillarKey, PortfolioProject } from '../utils/portfolioLogic';

export const PROFILE = {
  fullName: 'Modric Jesse',
  shortName: 'Modric Jesse',
  handle: '@modricjesse',
  email: 'modricjesse@gmail.com',
  portraitUrl: '/assets/aistudio/IMG_7436_d5029694.jpg',
  portraitAlt: 'Modric Jesse speaking in front of a Decentralized AI Operating System backdrop',
  eyebrow: 'Software Engineer · NVIDIA DLI Instructor · Busha Web3 Educator',
  headlineTop: 'Software built to ship.',
  headlineAccent: 'Complex systems made clear.',
  lead: 'I’m Modric Jesse — a full-stack software engineer, NVIDIA DLI Certified Instructor, and Busha Web3 Educator. I architect TypeScript, React, Rust, and Python applications, lead applied AI workshops, and translate blockchain protocols into clear human narratives.',
  socials: [
    { label: 'GitHub', href: 'https://github.com/Modricjesse' },
    { label: 'X (@Modricjesse)', href: 'https://x.com/Modricjesse' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/modricjesse/' },
    { label: 'Instagram', href: 'https://www.instagram.com/modricjesse/' },
  ],
  certifications: [
    'NVIDIA DLI Certified Instructor',
    'AWS AI & ML Foundations',
    'Cybersecurity',
    'Python Programming',
    'Digital Marketing',
    'Graphic Design',
  ],
};

export interface CapabilityTrack {
  id: string;
  number: string;
  pillar: PillarKey;
  label: string;
  title: string;
  description: string;
  highlights: string[];
  routePath: '/work' | '/ai-lab' | '/web3' | '/experience';
  ctaLabel: string;
}

export const CAPABILITY_TRACKS: CapabilityTrack[] = [
  {
    id: 'software',
    number: '01',
    pillar: 'build',
    label: 'Full-Stack Engineering',
    title: 'Production web apps, APIs & systems',
    description:
      'End-to-end applications built with TypeScript, React, Node.js, Python, Kotlin, and PostgreSQL — shipped cleanly with tested state models and Vercel edge deployments.',
    highlights: [
      'TypeScript, React, Next.js & responsive interface architecture',
      'Node.js, Python & PostgreSQL backend APIs with strict validation',
      'Authentication, audit logging, and compliance-ready data models',
    ],
    routePath: '/work',
    ctaLabel: 'Inspect live builds',
  },
  {
    id: 'ai',
    number: '02',
    pillar: 'ai',
    label: 'NVIDIA DLI Certified Instructor',
    title: 'Applied AI, RAG & deep learning workshops',
    description:
      'Hands-on technical instruction across Python, deep learning, Retrieval-Augmented Generation (RAG), multimodal agents, and accelerated data science with RunTechSpace and developer cohorts.',
    highlights: [
      'NVIDIA Deep Learning Institute certified lab facilitation',
      'Practical RAG architecture, embeddings & grounded evaluation',
      'Multimodal agent workflows, tool-calling guards & Gemini APIs',
    ],
    routePath: '/ai-lab',
    ctaLabel: 'Open AI Lab',
  },
  {
    id: 'web3',
    number: '03',
    pillar: 'web3',
    label: 'Busha Web3 Educator',
    title: 'Protocol engineering & Web3 ecosystem strategy',
    description:
      'Soroban/Stellar and Solana development paired with educational campaigns for Busha covering self-custody, crypto-security hygiene, CoW DAO, 0G Labs, SoSoValue, and Pharos.',
    highlights: [
      'Stellar/Soroban & Rust smart-contract exploration and tooling',
      'Busha educational threads on self-custody and secure asset rails',
      'Clear protocol explainers for DeFi, RWA tokenization & modular AI',
    ],
    routePath: '/web3',
    ctaLabel: 'Explore Web3 Hub',
  },
  {
    id: 'writing',
    number: '04',
    pillar: 'web3',
    label: 'Technical Writing & Mentorship',
    title: 'Conversion copy, docs & developer mentorship',
    description:
      'Product positioning, founder ghostwriting, technical documentation, and practical mentorship guiding emerging developers from fundamentals into shipped software.',
    highlights: [
      'High-clarity technical briefs, READMEs, and product messaging',
      'Developer onboarding & beginner-to-builder Python mentoring',
      'Actionable security checklists and user-facing UX copy',
    ],
    routePath: '/experience',
    ctaLabel: 'View experience',
  },
];

export const CURATED_LIVE_PROJECTS: PortfolioProject[] = [
  {
    id: 'hospital',
    slug: 'hospital',
    repoName: 'Hospital',
    numberLabel: '01',
    category: 'Blockchain · Full-Stack Web App',
    title: 'HospiChain',
    tagline: 'Tamper-evident healthcare records & clinical workflow web app',
    summary:
      'A live deployed TypeScript web application applying cryptographic verification and structured access workflows to clinical records management.',
    details:
      'Built and deployed live on Vercel to demonstrate verifiable medical record integrity, clean clinical dashboards, and role-aware data access flows backed by TypeScript and blockchain principles.',
    highlights: [
      'Live production deployment accessible immediately on Vercel',
      'TypeScript & responsive frontend built for clinical record workflows',
      'Cryptographic integrity model pairing structured data with verifiable audit trails',
      'Public source code maintained at github.com/modricjesse/Hospital',
    ],
    pillars: ['build', 'web3'],
    tags: ['TypeScript', 'React', 'Blockchain', 'Vercel'],
    date: '2026-12-04',
    yearLabel: 'Dec 2026',
    statusLabel: 'Live App',
    liveUrl: 'https://hospi-chain-eight.vercel.app',
    repoUrl: 'https://github.com/modricjesse/Hospital',
    isLiveDeployed: true,
    primaryLanguage: 'TypeScript',
    source: 'curated',
  },
  {
    id: 'prism',
    slug: 'prism',
    repoName: 'prism',
    numberLabel: '02',
    category: 'Stellar / Soroban · Block Explorer',
    title: 'Prism',
    tagline: 'Soroban-native block explorer for the Stellar network',
    summary:
      'A live deployed block explorer engineered specifically for Soroban smart-contract storage, invocation history, and emitted on-chain events on Stellar.',
    details:
      'Traditional Stellar explorers focus on classic operations and leave Soroban smart-contract state opaque. Prism exposes contract storage entries, invocation traces, and emitted events in a fast, developer-ready interface.',
    highlights: [
      'Live deployed web explorer running at prism-gules.vercel.app',
      'Built with TypeScript, Rust, and containerized indexing tooling',
      'Inspects Soroban contract storage, invocation history, and emitted events',
      'Full source code available at github.com/modricjesse/prism',
    ],
    pillars: ['build', 'web3'],
    tags: ['TypeScript', 'Rust', 'Stellar', 'Soroban', 'Vercel'],
    date: '2026-11-22',
    yearLabel: 'Nov 2026',
    statusLabel: 'Live App',
    liveUrl: 'https://prism-gules.vercel.app',
    repoUrl: 'https://github.com/modricjesse/prism',
    isLiveDeployed: true,
    primaryLanguage: 'TypeScript',
    source: 'curated',
  },
  {
    id: 'stellarforge',
    slug: 'stellarforge',
    repoName: 'stellarforge',
    numberLabel: '03',
    category: 'Web3 Protocol · RWA Tokenization',
    title: 'StellarForge',
    tagline: 'Compliance-aware Real World Asset (RWA) protocol on Stellar/Soroban',
    summary:
      'Institutional-grade Real World Asset tokenization protocol on Stellar/Soroban featuring compliance-aware asset contracts, an on-chain registry, governance controls, and a TypeScript SDK.',
    details:
      'Combines Rust/Soroban smart contracts with a developer-ergonomic TypeScript SDK and Python/shell automation to model compliant issuance, allowlist controls, and transparent on-chain registry governance.',
    highlights: [
      'Soroban smart contracts written in Rust with compliance-aware transfer rules',
      'On-chain asset registry and modular governance architecture',
      'Companion TypeScript SDK for clean application integration',
      'Public repository inspectable at github.com/modricjesse/stellarforge',
    ],
    pillars: ['build', 'web3'],
    tags: ['Rust', 'TypeScript', 'Soroban', 'RWA', 'Python'],
    date: '2026-11-24',
    yearLabel: 'Nov 2026',
    statusLabel: 'Open Source',
    repoUrl: 'https://github.com/modricjesse/stellarforge',
    isLiveDeployed: false,
    primaryLanguage: 'Rust',
    source: 'curated',
  },
  {
    id: 'verixa',
    slug: 'verixa',
    repoName: 'verixa',
    numberLabel: '04',
    category: 'Security & Identity Infrastructure',
    title: 'Verixa',
    tagline: 'Open-source authentication, authorization, verification & audit logging',
    summary:
      'Production-focused open-source infrastructure covering authentication, fine-grained authorization, identity verification, tamper-evident audit logging, and security governance.',
    details:
      'Architected in TypeScript with Dockerized deployment pipelines to give engineering teams composable identity primitives, role enforcement, and observable audit logs out of the box.',
    highlights: [
      'Modular authentication, identity verification, and authorization guards',
      'Structured audit logging built for security reviews and governance',
      'TypeScript & Docker architecture ready for self-hosted deployments',
      'Public repository inspectable at github.com/modricjesse/verixa',
    ],
    pillars: ['build'],
    tags: ['TypeScript', 'Auth', 'Audit Logging', 'Security', 'Docker'],
    date: '2026-11-20',
    yearLabel: 'Nov 2026',
    statusLabel: 'Open Source',
    repoUrl: 'https://github.com/modricjesse/verixa',
    isLiveDeployed: false,
    primaryLanguage: 'TypeScript',
    source: 'curated',
  },
  {
    id: 'xelma-backend',
    slug: 'xelma-backend',
    repoName: 'Xelma-Backend',
    numberLabel: '05',
    category: 'DeFi Backend · Prediction Market',
    title: 'Xelma Backend',
    tagline: 'TypeScript/Node.js backend for the Xelma decentralized XLM prediction market',
    summary:
      'Backend service architecture powering the Xelma decentralized XLM price prediction market on the Stellar/Soroban blockchain.',
    details:
      'Handles market indexing, settlement coordination, API endpoints, and Dockerized server execution in TypeScript/Node.js for real-time Stellar prediction markets.',
    highlights: [
      'TypeScript & Node.js API layer integrated with Stellar/Soroban contracts',
      'Designed for decentralized XLM price prediction market lifecycles',
      'Containerized workflow with Dockerfile and shell automation',
      'Full source code hosted at github.com/modricjesse/Xelma-Backend',
    ],
    pillars: ['build', 'web3'],
    tags: ['TypeScript', 'Node.js', 'Stellar', 'DeFi', 'Docker'],
    date: '2026-11-24',
    yearLabel: 'Nov 2026',
    statusLabel: 'Open Source',
    repoUrl: 'https://github.com/modricjesse/Xelma-Backend',
    isLiveDeployed: false,
    primaryLanguage: 'TypeScript',
    source: 'curated',
  },
  {
    id: 'ss-frontend',
    slug: 'ss-frontend',
    repoName: 'SS-frontend',
    numberLabel: '06',
    category: 'Frontend Engineering',
    title: 'SS Frontend',
    tagline: 'Modular TypeScript and CSS frontend application interface',
    summary:
      'Responsive frontend codebase structured around clean TypeScript components, modern CSS layout systems, and maintainable client-side state.',
    details:
      'Built for snappy user interactions, clear visual hierarchy, and straightforward integration with backend REST services.',
    highlights: [
      'Clean TypeScript & CSS component architecture',
      'Responsive desktop and mobile layout engineering',
      'Public source repository hosted at github.com/modricjesse/SS-frontend',
    ],
    pillars: ['build'],
    tags: ['TypeScript', 'CSS', 'JavaScript', 'Frontend'],
    date: '2026-11-22',
    yearLabel: 'Nov 2026',
    statusLabel: 'Open Source',
    repoUrl: 'https://github.com/modricjesse/SS-frontend',
    isLiveDeployed: false,
    primaryLanguage: 'TypeScript',
    source: 'curated',
  },
  {
    id: 'solana-rust-bootcamp-en',
    slug: 'solana-rust-bootcamp-en',
    repoName: 'Solana-Rust-Bootcamp-EN-',
    numberLabel: '07',
    category: 'Blockchain Engineering · Rust',
    title: 'Solana Rust Engineering Lab',
    tagline: 'Hands-on Rust and Solana on-chain program development workspace',
    summary:
      'Systems-level Rust and Solana program exercises exploring accounts, PDA derivations, instruction validation, and deterministic on-chain execution.',
    details:
      'Focused on low-level Solana architecture in Rust, reinforcing secure account ownership checks, serialization, and testing discipline.',
    highlights: [
      'Written in Rust targeting the Solana runtime model',
      'Covers account validation, PDAs, and secure instruction design',
      'Inspectable directly at github.com/modricjesse/Solana-Rust-Bootcamp-EN-',
    ],
    pillars: ['build', 'web3'],
    tags: ['Rust', 'Solana', 'Smart Contracts'],
    date: '2026-11-02',
    yearLabel: 'Nov 2026',
    statusLabel: 'Open Source',
    repoUrl: 'https://github.com/modricjesse/Solana-Rust-Bootcamp-EN-',
    isLiveDeployed: false,
    primaryLanguage: 'Rust',
    source: 'curated',
  },
  {
    id: 'sim-life',
    slug: 'sim-life',
    repoName: 'Sim-life',
    numberLabel: '08',
    category: 'Kotlin & Interactive Simulation',
    title: 'Sim-life',
    tagline: 'Kotlin and JavaScript simulation engine & interactive build',
    summary:
      'An original Kotlin and JavaScript simulation codebase built to model dynamic state progression and interactive decision loops.',
    details:
      'Showcases multi-language versatility across Kotlin and JavaScript with clean domain logic and modular event progression.',
    highlights: [
      'Original repository authored in Kotlin and JavaScript',
      'Models stateful simulation loops and user-driven outcomes',
      'Public source code hosted at github.com/modricjesse/Sim-life',
    ],
    pillars: ['build'],
    tags: ['Kotlin', 'JavaScript', 'Simulation'],
    date: '2026-10-18',
    yearLabel: 'Oct 2026',
    statusLabel: 'Open Source',
    repoUrl: 'https://github.com/modricjesse/Sim-life',
    isLiveDeployed: false,
    primaryLanguage: 'Kotlin',
    source: 'curated',
  },
];

export interface SkillGroup {
  category: string;
  items: string[];
  description: string;
}

export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: 'Frontend & Interfaces',
    items: ['TypeScript', 'React', 'HTML5', 'CSS3', 'Tailwind CSS', 'JavaScript'],
    description: 'Accessible, responsive, high-contrast web applications built with clean state architecture.',
  },
  {
    category: 'Backend, Data & Systems',
    items: ['Node.js', 'Express', 'Python', 'Kotlin', 'SQL', 'PostgreSQL', 'Docker'],
    description: 'Validated REST APIs, relational schemas, audit logging, and reliable server deployments.',
  },
  {
    category: 'Applied AI & Instruction',
    items: ['NVIDIA DLI', 'RAG Architectures', 'Multimodal Agents', 'Gemini API', 'AWS AI/ML'],
    description: 'Hands-on technical facilitation, retrieval evaluation, and grounded AI product integration.',
  },
  {
    category: 'Web3, Protocols & Security',
    items: ['Rust', 'Stellar / Soroban', 'Solana', 'Busha Education', 'CoW DAO', 'Cybersecurity'],
    description: 'Smart-contract ecosystems, block explorers, RWA tokenization tooling, and crypto-security education.',
  },
];

export interface ExperienceRole {
  period: string;
  role: string;
  organization: string;
  summary: string;
  impact: string[];
}

export const EXPERIENCE_ROLES: ExperienceRole[] = [
  {
    period: 'Current',
    role: 'Web3 Educator & Content Contributor',
    organization: 'Busha',
    summary:
      'Producing high-retention educational threads, crypto-security awareness campaigns, market recaps, and user onboarding narratives across BTC, ETH, SOL, and XLM.',
    impact: [
      'Translates self-custody, network matching, and anti-phishing hygiene into plain-language guides',
      'Covers DeFi and modular infrastructure including CoW DAO, 0G Labs, SoSoValue, and Pharos',
    ],
  },
  {
    period: 'Current',
    role: 'NVIDIA DLI Certified Instructor',
    organization: 'NVIDIA Deep Learning Institute · RunTechSpace',
    summary:
      'Facilitating hands-on technical workshops and developer labs covering accelerated Python data science, Retrieval-Augmented Generation (RAG), and multimodal AI agents.',
    impact: [
      'Guides builders from first principles to working grounded retrieval pipelines',
      'Co-delivers live developer sessions alongside RunTechSpace technical teams',
    ],
  },
  {
    period: 'Operations',
    role: 'Compliance & Operations Officer',
    organization: 'Institutional Operations',
    summary:
      'Managed structured operational compliance workflows, quality checklists, and audit-ready record standards.',
    impact: [
      'Replaced ad-hoc manual tracking with normalized checklists and clear reporting cycles',
      'Enforced accuracy and verification standards across institutional processes',
    ],
  },
  {
    period: 'Instruction',
    role: 'Computer Instructor & Python Programmer',
    organization: 'Digital Dreams Academy',
    summary:
      'Taught practical Python programming, foundational computing, and debugging workflows to emerging developers.',
    impact: [
      'Designed project-first weekly Python labs and one-on-one code review sessions',
      'Mentored beginners into confident builders shipping real web and CLI tools',
    ],
  },
];
