// Single source of truth for all portfolio content.
// The employer is never stored in this repo. To show it on a private build,
// set VITE_EMPLOYER in your local .env and flip showCurrentEmployer to true.
export const profile = {
  name: 'H H Hemanth Kumar',
  first: 'Hemanth',
  roles: ['DevOps Engineer', 'Software Engineer', 'Cloud Builder', 'AI/ML Developer'],
  pitch: 'I build reliable pipelines, cloud infrastructure and intelligent systems.',
  location: 'Bengaluru, India',
  showCurrentEmployer: false,
  employer: import.meta.env?.VITE_EMPLOYER || '',
  email: 'hemantharish04@gmail.com',
  links: {
    GitHub: 'https://github.com/ByteAcumen',
    LinkedIn: 'https://www.linkedin.com/in/h-h-hemanth-kumar',
    Email: 'mailto:hemantharish04@gmail.com',
  },
  about: [
    'I am a software and DevOps engineer with a background in full-stack development and AI/ML. Day to day I work on CI/CD with Azure DevOps and build on AWS with Terraform, containers and security scanning.',
    'Earlier I built NestJS APIs and React dashboards with Playwright end-to-end tests, and developed an AI-powered KYC pipeline with OCR and facial recognition. I hold a B.Tech in Computer Science (IoT specialisation) from Presidency University, Bengaluru.',
  ],
  facts: [
    { k: '25', v: 'public repositories', note: 'GitHub, 04 Dec 2026' },
    { k: '3', v: 'hackathon results', note: 'SIH 2025, NASA Space Apps 2024, InnovateX 2.0' },
    { k: '2026', v: 'B.Tech completed', note: 'Presidency University' },
  ],
}

export const projects = [
  {
    id: 'defenddos', name: 'DefenDDoS-Cloud', tag: 'Cloud security · ML',
    blurb: 'Cloud-native DDoS protection that detects anomalies with Isolation Forest and an LSTM autoencoder, keeps blockchain-based audit logs and applies AWS WAF rules automatically.',
    stack: ['AWS WAF', 'TypeScript', 'Isolation Forest', 'LSTM autoencoder'],
    url: 'https://github.com/ByteAcumen/DefenDDoS-Cloud',
  },
  {
    id: 'atlas', name: 'ATLAS', tag: 'Threat analysis · Graph ML',
    blurb: 'AI threat analysis using machine learning and graph analytics to detect coordinated cyberattacks and reduce false positives.',
    stack: ['Python', 'Graph analytics', 'scikit-learn'],
    url: 'https://github.com/ByteAcumen/ATLAS',
  },
  {
    id: 'careerpilot', name: 'CareerPilot', tag: 'Multi-agent platform',
    blurb: 'An AI-powered career operating system: a multi-agent platform built with Google ADK, Gemini, Next.js and FastAPI.',
    stack: ['Google ADK', 'Gemini', 'Next.js', 'FastAPI'],
    url: 'https://github.com/ByteAcumen/CareerPilot',
  },
  {
    id: 'resuflow', name: 'ResuFlow-AI', tag: 'Self-hosted AI',
    blurb: 'A self-hosted platform that turns static PDF resumes into interactive, conversational agents using open-source tools.',
    stack: ['LLM', 'RAG', 'Self-hosted'],
    url: 'https://github.com/ByteAcumen/ResuFlow-AI',
  },
  {
    id: 'temple', name: 'Temple Crowd Management', tag: 'Predictive AI',
    blurb: 'AI-based crowd prediction and management for the Somnath, Dwarka, Ambaji and Pavagadh temples.',
    stack: ['TypeScript', 'Machine learning', 'Prediction'],
    url: 'https://github.com/ByteAcumen/temple-crowd-management',
  },
  {
    id: 'kyc', name: 'AI-powered KYC pipeline', tag: 'Computer vision',
    blurb: 'OCR and facial recognition pipeline for secure identity verification, built during an AI/ML internship.',
    stack: ['PyTorch', 'OpenCV', 'OCR'],
    url: null,
  },
]

export const skills = {
  'Cloud & DevOps': ['AWS', 'Azure DevOps', 'Terraform', 'Terragrunt', 'Docker', 'Amazon ECS', 'Lambda', 'Step Functions', 'EventBridge', 'SonarQube', 'Veracode', 'Linux', 'GitHub Actions'],
  'Backend & Web': ['Node.js', 'NestJS', 'TypeScript', 'React', 'Next.js', 'PostgreSQL', 'MongoDB', 'Playwright'],
  'AI / ML': ['Python', 'PyTorch', 'scikit-learn', 'OpenCV', 'FastAPI', 'Amazon Bedrock', 'OpenSearch Serverless', 'Google ADK'],
}

export const experience = [
  { when: 'Jun 2026 · now', title: 'Software Engineer / DevOps Engineer', org: 'employer', points: ['CI/CD pipelines in Azure DevOps with SonarQube and Veracode scanning', 'AWS workloads on Lambda, Step Functions, EventBridge and S3; containers on ECR and ECS', 'Terraform and Terragrunt for environments; Amazon Bedrock agent workflows'] },
  { when: 'Feb 2026 · Jun 2026', title: 'Software Developer Intern', org: 'truHypothesys Risk Solutions', points: ['NestJS REST APIs, React dashboards, Azure deployments', 'Playwright end-to-end tests for reliability'] },
  { when: 'Apr 2025 · Sep 2025', title: 'Web Developer', org: 'Codezye Cyber', points: ['Built the company website end to end'] },
  { when: 'Oct 2024 · Dec 2024', title: 'Software Developer', org: 'Innovitegra Solutions', points: ['AI/ML project: preprocessing, training and evaluation'] },
  { when: 'Jul 2024 · Oct 2024', title: 'Web Developer', org: 'Crecientech', points: ['Responsive web apps on the MEAN stack'] },
]

export const awards = [
  'Smart India Hackathon 2025: finalist',
  'NASA Space Apps Challenge 2024: Galactic Problem Solver',
  'InnovateX 2.0: 3rd place',
]
