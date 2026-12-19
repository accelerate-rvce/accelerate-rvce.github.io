export interface Project {
  slug: string;
  title: string;
  description: string;
  longDescription?: string;
  tags: string[];
  contributors: string[];
  github: string;
  demo?: string;
  image?: string;
  featured: boolean;
}

export const projects: Project[] = [
  {
    slug: "accelerate-portal",
    title: "Accelerate Portal",
    description: "The core platform hosting resource archives, student achievements, and workshop registrations for club members.",
    longDescription:
      "This website itself — a React, TypeScript and Vite application that serves as the public face of Accelerate: events, projects, team directory, learning resources and recruitment. Built and maintained in the open by club members as a living portfolio of the community's engineering work.",
    tags: ["React", "TypeScript", "Tailwind CSS", "Vite"],
    contributors: [],
    github: "https://github.com/accelerate-rvce/accelerate-portal",
    featured: true
  },
  {
    slug: "rvce-placement-observatory",
    title: "RVCE Placement Observatory",
    description: "An automated web scraper and data aggregator summarizing historical company hiring statistics, interview workflows, and salaries.",
    tags: ["Python", "Selenium", "Pandas", "FastAPI"],
    contributors: [],
    github: "https://github.com/accelerate-rvce/placement-observatory",
    featured: true
  },
  {
    slug: "aura-audio-engine",
    title: "Aura Audio Engine",
    description: "A zero-latency, cloud-fallback audio synchronization layer designed to enable real-time music sharing across low-bandwidth environments.",
    tags: ["Go", "WebRTC", "React", "Rust"],
    contributors: [],
    github: "https://github.com/accelerate-rvce/aura-audio",
    featured: true
  },
  {
    slug: "gitsec-cicd-guardian",
    title: "GitSec CI/CD Guardian",
    description: "A GitHub Action that automatically scans commits for API credentials, hardcoded keys, and dependency vulnerabilities in real-time.",
    tags: ["TypeScript", "GitHub Actions", "Docker", "Security"],
    contributors: [],
    github: "https://github.com/accelerate-rvce/gitsec-guardian",
    featured: false
  },
  {
    slug: "devquest-hackathon-engine",
    title: "DevQuest Hackathon Engine",
    description: "An open-source custom hackathon portal with team matching, project submissions, and automatic judge-allocation algorithms.",
    tags: ["Next.js", "PostgreSQL", "Prisma", "Tailwind CSS"],
    contributors: [],
    github: "https://github.com/accelerate-rvce/devquest-engine",
    featured: false
  },
  {
    slug: "edgecompute-iot",
    title: "EdgeCompute-IoT",
    description: "A lightweight message-broker protocol client built to handle lossy sensor data transmissions on Edge and IoT devices.",
    tags: ["C++", "MQTT", "ESP32", "IoT"],
    contributors: [],
    github: "https://github.com/accelerate-rvce/edgecompute-iot",
    featured: false
  }
];
