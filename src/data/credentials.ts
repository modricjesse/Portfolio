import certUnnImg from '../assets/images/cert_unn_bsc_clearance_1795971032659.jpg';
import certEtfImg from '../assets/images/cert_enugu_tech_festival_1795971032720.jpg';
import certPropelJobbermanImg from '../assets/images/cert_propel_jobberman_skills_1795971033318.jpg';
import certLightBearersImg from '../assets/images/cert_light_bearers_volunteer_1795971032746.jpg';
import certNpcBirthImg from '../assets/images/cert_npc_birth_registration_1795971033490.jpg';
import certNjikokaLgaImg from '../assets/images/cert_njikoka_lga_origin_1795971034269.jpg';
import type { QualificationCredential } from '../utils/credentialsLogic';

export const RAW_DOSSIER_URL =
  '/assets/aistudio/Credentials_Dossier_-_Google_AI_Studio_Ready_e9627727';

export const DOSSIER_METADATA = {
  documentTitle: 'Centralized Personal & Professional Credentials Dossier',
  owner: 'Muodili Sopuluchukwu Jesse (Modric Jesse)',
  contactEmail: 'modricjesse@gmail.com',
  classification: 'Academic, Identity & Professional Credentials',
  version: 'Version 1.0 (2026 Audit)',
};

export const QUALIFICATION_CREDENTIALS: QualificationCredential[] = [
  {
    id: 'unn-bsc-clearance',
    qualificationTitle: 'B.Sc. Computer Science & Institutional Clearance',
    whereMentioned: 'Hero · About · Journey · UNN Blockchain Thesis',
    category: 'academic',
    categoryLabel: 'Academic Degree',
    issuingBody: 'University of Nigeria, Nsukka (Dept. of Computer Science)',
    credentialType: 'Higher Education Academic Project & Final Institutional Clearance',
    sourceRepository: 'Google Drive Academic Vault',
    statusLabel: 'Fully Cleared',
    dateLabel: '2024',
    verificationRef: 'UNN-CS-CLEARANCE-2024',
    details:
      'Bachelor of Science (B.Sc.) in Computer Science alongside full institutional clearance across Departmental, Faculty, Library, Bursary, and Student Affairs units — anchoring the UNN communicable-disease blockchain hospital thesis.',
    highlights: [
      'Departmental & Faculty Clearance',
      'Bursary & Library Sign-off',
      'Blockchain HealthTech Thesis Defense',
    ],
    hasDossierDocument: true,
    defaultImagePath: certUnnImg,
    sealCode: 'UNN · B.Sc.',
    accentHex: '#c9f36a',
  },
  {
    id: 'enugu-tech-festival-2026',
    qualificationTitle: 'Enugu Tech Festival 2026 Technical Participation',
    whereMentioned: 'Expertise · Community & Developer Ecosystem',
    category: 'professional',
    categoryLabel: 'Technical & Ecosystem',
    issuingBody: 'Enugu Tech Festival Organizing Committee (ETF Executive Committee)',
    credentialType: 'Professional Conference & Ecosystem Participation',
    sourceRepository: 'Gmail Mailbox Inbox',
    statusLabel: 'Verified Active',
    dateLabel: 'Feb 2026',
    verificationRef: 'ETF-2026-PARTICIPATION',
    details:
      'Recognizes active participation across software engineering technical tracks, applied AI & ecosystem workshops, and founder/developer networking sessions at Enugu Tech Festival 2026.',
    highlights: [
      'Technical Tracks',
      'Technology Ecosystem Workshops',
      'Developer Networking Sessions',
    ],
    hasDossierDocument: true,
    defaultImagePath: certEtfImg,
    sealCode: 'ETF · 2026',
    accentHex: '#8ee0c1',
  },
  {
    id: 'propel-jobberman-soft-skills',
    qualificationTitle: 'Propel X × Jobberman Soft Skills Assessment',
    whereMentioned: 'Expertise · Copywriting · Compliance Operations',
    category: 'professional',
    categoryLabel: 'Professional Assessment',
    issuingBody: 'Jobberman Nigeria & Propel X Platform',
    credentialType: 'Soft Skills Certification & Competency Assessment',
    sourceRepository: 'Gmail / Jobberman Candidate Portal',
    statusLabel: 'Passed / Certified',
    dateLabel: '2026 Audit',
    verificationRef: 'PX-JOBBERMAN-CERTIFIED',
    details:
      'Verified professional workplace assessment certifying executive communication, ethical decision-making, and structured problem solving across collaborative engineering and compliance teams.',
    highlights: [
      'Critical Thinking',
      'Professional Communication',
      'Workplace Ethics',
      'Problem Solving',
      'Emotional Intelligence',
    ],
    hasDossierDocument: true,
    defaultImagePath: certPropelJobbermanImg,
    sealCode: 'PROPEL × JB',
    accentHex: '#ff9b70',
  },
  {
    id: 'light-bearers-volunteer',
    qualificationTitle: 'Light Bearers Network Volunteer Appreciation',
    whereMentioned: 'Beyond · Community Mobilization & Outreach',
    category: 'professional',
    categoryLabel: 'Leadership & Volunteer',
    issuingBody: 'Light Bearers Network International',
    credentialType: 'Certificate of Appreciation & Volunteer Service',
    sourceRepository: 'Google Drive / Gmail Archives',
    statusLabel: 'Verified Service',
    dateLabel: '2026 Audit',
    verificationRef: 'LBN-VOL-CERT-REF',
    details:
      'Issued in recognition of dedicated service, grassroots community mobilization, and leadership contributions throughout organizational outreach programs.',
    highlights: [
      'Community Mobilization',
      'Outreach Leadership',
      'Dedicated Volunteer Service',
    ],
    hasDossierDocument: true,
    defaultImagePath: certLightBearersImg,
    sealCode: 'LBN · VOL',
    accentHex: '#c9f36a',
  },
  {
    id: 'npc-birth-certificate',
    qualificationTitle: 'National Population Commission Birth Registration',
    whereMentioned: 'About · Verified Civil & Legal Identity',
    category: 'identity',
    categoryLabel: 'Civil Identity',
    issuingBody: 'National Population Commission (NPC), Federal Republic of Nigeria',
    credentialType: 'Official Civil Birth Registration & Identity',
    sourceRepository: 'Google Drive Identity Documents Folder',
    statusLabel: 'Verified Scan',
    dateLabel: 'Civil Record',
    verificationRef: 'NPC-CIVIL-RECORD-ID',
    details:
      'Official Federal Republic of Nigeria civil birth registration record bearing the official NPC Registration Stamp, Entry Number, and Legal Civil Record ID for institutional verification.',
    highlights: [
      'Official NPC Registration Stamp',
      'Entry Number',
      'Legal Civil Record ID',
    ],
    hasDossierDocument: true,
    defaultImagePath: certNpcBirthImg,
    sealCode: 'NPC · NIGERIA',
    accentHex: '#8ee0c1',
  },
  {
    id: 'njikoka-lga-identification',
    qualificationTitle: 'Njikoka LGA Certificate of Indigene Identification',
    whereMentioned: 'About · State & Local Civil Verification',
    category: 'identity',
    categoryLabel: 'State / Local Identity',
    issuingBody: 'Njikoka Local Government Area Headquarters, Abagana, Anambra State',
    credentialType: 'Certificate of State of Origin & Local Government Identification',
    sourceRepository: 'Google Drive Identity Documents Folder',
    statusLabel: 'Verified Scan',
    dateLabel: 'Civil Record',
    verificationRef: 'NJIKOKA-LGA-ANAMBRA',
    details:
      'Official State of Origin and Local Government Area indigene attestation issued by Njikoka LGA Secretariat, duly endorsed by the Executive Chairman and Secretary under the official LGA seal.',
    highlights: [
      'Executive Chairman / Secretary Endorsed',
      'Official Seal of Njikoka LGA',
      'Anambra State Civil Verification',
    ],
    hasDossierDocument: true,
    defaultImagePath: certNjikokaLgaImg,
    sealCode: 'NJIKOKA · LGA',
    accentHex: '#ff9b70',
  },
  {
    id: 'nvidia-dli-instructor',
    qualificationTitle: 'NVIDIA DLI Certified Instructor',
    whereMentioned: 'Hero · About · AI Lab · Journey',
    category: 'ai-tech',
    categoryLabel: 'AI Instruction',
    issuingBody: 'NVIDIA Deep Learning Institute (DLI)',
    credentialType: 'Instructor Certification & Workshop Authorization',
    sourceRepository: 'NVIDIA DLI Instructor Portal',
    statusLabel: 'Portfolio Qualification · Upload Scan Ready',
    dateLabel: '2025 – 2026',
    verificationRef: 'NVIDIA-DLI-CERTIFIED',
    details:
      'Certified to facilitate hands-on deep learning, Retrieval-Augmented Generation (RAG), multimodal AI agents, and accelerated data science cohorts alongside university chapters and RunTechSpace.',
    highlights: [
      'Deep Learning Fundamentals',
      'RAG & Vector Retrieval Labs',
      'Multimodal AI Agents',
    ],
    hasDossierDocument: false,
    sealCode: 'NVIDIA · DLI',
    accentHex: '#8ee0c1',
  },
  {
    id: 'aws-ai-ml',
    qualificationTitle: 'AWS AI & Machine Learning Training',
    whereMentioned: 'About Certifications · Toolkit · AI Lab',
    category: 'ai-tech',
    categoryLabel: 'Cloud & Machine Learning',
    issuingBody: 'Amazon Web Services (AWS)',
    credentialType: 'Cloud AI & ML Credential Track',
    sourceRepository: 'AWS Training & Certification Vault',
    statusLabel: 'Portfolio Qualification · Upload Scan Ready',
    dateLabel: '2025',
    verificationRef: 'AWS-AI-ML-FOUNDATIONS',
    details:
      'Applied training across cloud-hosted machine learning workflows, managed foundation models, inference deployment patterns, and data preparation.',
    highlights: ['Cloud Inference', 'ML Workflows', 'Model Evaluation'],
    hasDossierDocument: false,
    sealCode: 'AWS · AI/ML',
    accentHex: '#c9f36a',
  },
  {
    id: 'cybersecurity-track',
    qualificationTitle: 'Cybersecurity & Web3 Threat Hygiene',
    whereMentioned: 'About Certifications · Toolkit · Web3 Hub',
    category: 'ai-tech',
    categoryLabel: 'Security & Defensive Ops',
    issuingBody: 'Cybersecurity Training & Busha Awareness Programs',
    credentialType: 'Security Fundamentals & Self-Custody Literacy',
    sourceRepository: 'Certificates Folder / Upload Slot',
    statusLabel: 'Portfolio Qualification · Upload Scan Ready',
    dateLabel: '2025 – 2026',
    verificationRef: 'SEC-CYBER-HYGIENE',
    details:
      'Covers access control, authentication security, API hardening, phishing defense, and self-custody wallet drainer prevention featured in the Busha security playbook.',
    highlights: [
      'API & Access Hardening',
      'Phishing Defense',
      'Self-Custody Security',
    ],
    hasDossierDocument: false,
    sealCode: 'SEC · OPS',
    accentHex: '#ff9b70',
  },
  {
    id: 'python-programming-cert',
    qualificationTitle: 'Python Programming & Computing Instruction',
    whereMentioned: 'About Certifications · Journey (Digital Dreams Academy)',
    category: 'academic',
    categoryLabel: 'Software Engineering',
    issuingBody: 'Digital Dreams Academy / Core Computing Curriculum',
    credentialType: 'Language Competency & Instructor Practice',
    sourceRepository: 'Teaching & Dev Archives',
    statusLabel: 'Portfolio Qualification · Upload Scan Ready',
    dateLabel: '2024 – 2025',
    verificationRef: 'PY-INSTRUCTOR-DDA',
    details:
      'Practical Python engineering, algorithmic problem solving, SQL integration, and 8-week cohort curriculum delivery guiding beginners into working builders.',
    highlights: ['Python Scripting', 'Data Structures', 'Cohort Instruction'],
    hasDossierDocument: false,
    sealCode: 'PYTHON · DEV',
    accentHex: '#c9f36a',
  },
  {
    id: 'digital-marketing-graphic-design',
    qualificationTitle: 'Digital Marketing & Graphic Design',
    whereMentioned: 'About Certifications · Toolkit · Expertise Copywriting',
    category: 'professional',
    categoryLabel: 'Growth & Visual Design',
    issuingBody: 'Applied Brand, Content & Visual Communication Programs',
    credentialType: 'Marketing Strategy & Visual Design Track',
    sourceRepository: 'Creative & Strategy Archives',
    statusLabel: 'Portfolio Qualification · Upload Scan Ready',
    dateLabel: '2024 – 2026',
    verificationRef: 'CREATIVE-MKTG-DESIGN',
    details:
      'Conversion-oriented product messaging, high-retention campaign storytelling, and editorial visual layout systems supporting Web3 onboarding and product launches.',
    highlights: ['Conversion Copywriting', 'Brand Systems', 'Campaign Design'],
    hasDossierDocument: false,
    sealCode: 'BRAND · UX',
    accentHex: '#ff9b70',
  },
];

export interface SearchOperatorEntry {
  id: string;
  source: 'Gmail' | 'Google Drive';
  category: string;
  query: string;
}

export const WORKSPACE_SEARCH_OPERATORS: SearchOperatorEntry[] = [
  {
    id: 'gmail-academic',
    source: 'Gmail',
    category: 'Academic & Clearance Documents',
    query:
      'from:(unn.edu.ng OR portal.unn.edu.ng) OR subject:("UNN" OR "Clearance" OR "Computer Science" OR "Degree Project")',
  },
  {
    id: 'gmail-skills',
    source: 'Gmail',
    category: 'Soft Skills & Professional Certifications',
    query:
      'from:(jobberman.com OR propel.community) OR subject:("Jobberman" OR "Propel" OR "Soft Skills" OR "Assessment")',
  },
  {
    id: 'gmail-events',
    source: 'Gmail',
    category: 'Conference & Volunteer Certificates',
    query:
      'subject:("Enugu Tech Festival" OR "Light Bearers" OR "Volunteer Certificate" OR "Certificate of Participation")',
  },
  {
    id: 'gmail-civil',
    source: 'Gmail',
    category: 'Civil Identity & Official Scans',
    query:
      'filename:pdf (birth OR certificate OR origin OR "Njikoka" OR "NPC" OR "Population Commission")',
  },
  {
    id: 'drive-general',
    source: 'Google Drive',
    category: 'General Certificate & Attestation Retrieval',
    query:
      'type:pdf ("Certificate" OR "Clearance" OR "Attestation" OR "Degree" OR "Statement of Result")',
  },
  {
    id: 'drive-academic',
    source: 'Google Drive',
    category: 'Academic Record Folders',
    query: 'title:UNN OR title:Computer_Science OR title:Clearance OR title:Project',
  },
  {
    id: 'drive-identity',
    source: 'Google Drive',
    category: 'Civil Identity Scans',
    query: 'title:NPC OR title:Birth OR title:Njikoka OR title:Origin OR title:LGA',
  },
];

export interface RecoveryProcedureItem {
  id: string;
  title: string;
  issuingBody: string;
  portalOrOffice: string;
  steps: string[];
}

export const RECOVERY_PROCEDURES: RecoveryProcedureItem[] = [
  {
    id: 'rec-unn',
    title: 'UNN Academic Degree Certificate & Official Transcripts',
    issuingBody: 'Office of the Registrar (Academic Affairs), University of Nigeria, Nsukka',
    portalOrOffice: 'alumni.unn.edu.ng/itranscript',
    steps: [
      'Access the UNN iTranscript portal and log in using the graduate Matriculation Number.',
      'Select request type: Official Academic Transcript or Replacement Degree Certificate.',
      'Upload supporting documentation: Sworn Affidavit of Loss from a High Court, Police Extract, and copy of Final Clearance Slip.',
      'Generate Remita Retrieval Reference (RRR) and complete administrative payment.',
      'Submit for processing and monitor status via the tracking reference ID.',
    ],
  },
  {
    id: 'rec-njikoka',
    title: 'Njikoka LGA Identification Certificate',
    issuingBody: 'Njikoka Local Government Secretariat, Abagana, Anambra State',
    portalOrOffice: 'Njikoka LGA Identity Department (Abagana)',
    steps: [
      'Draft a formal Letter of Application for Re-issuance of Identification Certificate addressed to the Local Government Chairman.',
      'Obtain a Sworn Affidavit of Loss / Indigene Identity from a State High Court or Magistrate Court.',
      'Obtain an official Letter of Identification from the Traditional Ruler (Igwe) or Town Union President-General within Njikoka LGA.',
      'Submit application package with two recent passport photographs to the LGA Identity Department.',
      'Pay the required local government revenue fee to receive the re-issued Certificate of Identification.',
    ],
  },
  {
    id: 'rec-npc',
    title: 'NPC Birth Certificate / Attestation of Birth',
    issuingBody: 'National Population Commission (NPC), Federal Republic of Nigeria',
    portalOrOffice: 'Nearest NPC State HQ or Local Government Office',
    steps: [
      'Visit the nearest NPC State HQ or Local Government Office.',
      'For adult replacements or late registration, request the official NPC Attestation of Birth Document (legally equivalent to a birth certificate).',
      'Present a Sworn Affidavit of Age Declaration / Loss of Certificate executed at a Court of Law.',
      'Present valid photo identification (NIN Slip, International Passport, or Voter Card).',
      'Complete NPC Form B.1 and pay the statutory processing fee to obtain the barcoded NPC Attestation Certificate.',
    ],
  },
  {
    id: 'rec-professional',
    title: 'Jobberman / Propel X & Event Certificates',
    issuingBody:
      'Jobberman Nigeria, Propel X, Enugu Tech Festival, Light Bearers Network',
    portalOrOffice: 'propel.community / Registered Email (modricjesse@gmail.com)',
    steps: [
      'Jobberman / Propel X: Log in to propel.community or Jobberman portal using modricjesse@gmail.com and open Profile > Certifications to re-download badges.',
      'If portal access is unavailable, email platform support with candidate ID details.',
      'Event & Community Badges: Send a formal inquiry to the Enugu Tech Festival or Light Bearers Network secretariat with registration or volunteer dates for a regenerated PDF.',
    ],
  },
];

export const DOSSIER_CONTEXT_JSON = JSON.stringify(
  {
    system_instruction:
      'You are processing the verified credentials dossier for Modric Jesse. Use this structured context to validate qualifications, verify document origin, generate resume entries, or fulfill background check queries.',
    entity_profile: {
      full_name: 'Modric Jesse',
      email: 'modricjesse@gmail.com',
      education: {
        institution: 'University of Nigeria, Nsukka',
        degree: 'B.Sc. Computer Science',
        clearance_status: 'Complete',
      },
      certifications: [
        { name: 'Light Bearers Network Volunteer Appreciation', type: 'Volunteer' },
        { name: 'Enugu Tech Festival 2026 Participation', type: 'Conference' },
        {
          name: 'Propel X Jobberman Soft Skills Assessment',
          type: 'Professional Soft Skills',
        },
      ],
      identity_documents: [
        { type: 'Birth Certificate', issuer: 'National Population Commission' },
        {
          type: 'Identification Certificate',
          issuer: 'Njikoka LGA, Anambra State',
        },
      ],
    },
  },
  null,
  2,
);
