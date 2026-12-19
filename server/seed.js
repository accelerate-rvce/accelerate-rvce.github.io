import { db, getSetting, setSetting } from './db.js';
import { hashPassword } from './auth.js';

/** Seed content mirrors src/data on the frontend. Runs only on an empty DB. */
const seedEvents = [
  { slug: 'hack4sdg', title: 'HACK4SDG Ideathon', type: 'Competition', date_text: 'September 26, 2026', year: '2026', venue: 'RV College of Engineering, Bengaluru', description: "Accelerate's ideathon where student teams pitched tech solutions mapped to the UN Sustainable Development Goals — judged live with audience Q&A. See the photo gallery.", long_description: "HACK4SDG is Accelerate's ideathon where student teams pitch technology-driven solutions mapped to the UN Sustainable Development Goals. Teams presented working prototypes and slide decks to a judging panel — from lost-and-found networks and green-shift infrastructure ideas to AI-assisted learning tools — followed by an open Q&A with the audience.", link: '/events/hack4sdg', status: 'completed', featured: 1 },
  { slug: 'accelerate-hackathon-2026', title: 'Accelerate Hackathon 2026', type: 'Hackathon', date_text: 'March 14-15, 2026', year: '2026', venue: 'RV College of Engineering, Bengaluru', description: 'The flagship annual hackathon of RVCE bringing together 300+ students to build solutions for real-world municipal and enterprise challenges.', status: 'upcoming' },
  { slug: 'rust-systems-bootcamp-2026', title: 'Rust Systems Programming Bootcamp', type: 'Bootcamp', date_text: 'February 10-12, 2026', year: '2026', venue: '', description: 'A hands-on, deep-dive bootcamp covering ownership, borrowing, concurrency, and WebAssembly compilation in Rust.', status: 'upcoming' },
  { slug: 'decentralized-web3-summit-2025', title: 'Decentralized Systems & Web3 Summit', type: 'Session', date_text: 'October 18, 2025', year: '2025', venue: '', description: 'A structured masterclass introducing smart contract security auditing, gas optimizations, and decentralized oracle integration.', status: 'completed' },
  { slug: 'open-source-october-2025', title: 'Open Source October', type: 'Session', date_text: 'October 1-31, 2025', year: '2025', venue: '', description: 'A month-long campaign guiding students on git workflows, contributing to public packages, and creating robust PRs.', link: 'https://github.com/accelerate-rvce', status: 'completed' },
  { slug: 'cloud-native-k8s-2025', title: 'Cloud Native Deployments with K8s', type: 'Workshop', date_text: 'August 24, 2025', year: '2025', venue: '', description: 'Hands-on session on container orchestration, service meshes, helm charts, and continuous integration pipelines.', status: 'completed' },
  { slug: 'algorithmic-code-sprint-2024', title: 'Algorithmic Code Sprint', type: 'Competition', date_text: 'November 5, 2024', year: '2024', venue: '', description: 'Intense competitive programming arena testing dynamic programming, graph traversal, and mathematical optimization algorithms.', status: 'completed' }
];

const seedMembers = [
  { name: 'Dr. G. Shobha', role: 'Professor & Head of Dept, CSE', division: 'Faculty Advisors', linkedin: 'https://linkedin.com' },
  { name: 'Dr. K. G. Srinivasa', role: 'Faculty Coordinator, Accelerate', division: 'Faculty Advisors', linkedin: 'https://linkedin.com' },
  { name: 'Megha', role: 'President', division: 'Core Team' },
  { name: 'Sutej', role: 'Vice President', division: 'Core Team' },
  { name: 'Ayush', role: 'Vice President', division: 'Core Team' },
  { name: 'Sudeep', role: 'Secretary', division: 'Core Team' },
  { name: 'Rayyan', role: 'Secretary', division: 'Core Team' },
  { name: 'Harshita', role: 'Finance & Sponsorship Head', division: 'Core Team' },
  { name: 'Ansh', role: 'Treasurer', division: 'Core Team' },
  { name: 'Noyonika', role: 'Design Head', division: 'Core Team' },
  { name: 'Shreyas Kale', role: 'Media Head', division: 'Core Team' },
  { name: 'Sandesh', role: 'CP Head', division: 'Core Team' },
  { name: 'Vaibhav Rathod', role: 'Dev Head', division: 'Core Team' },
  { name: 'Kasvi', role: 'AIML Head', division: 'Core Team' },
  { name: 'Gurupranesh', role: 'Cybersecurity Head', division: 'Core Team' }
];

const seedProjects = [
  { slug: 'accelerate-portal', title: 'Accelerate Portal', description: 'The core platform hosting resource archives, student achievements, and workshop registrations for club members.', long_description: 'This website itself — a React, TypeScript and Vite application that serves as the public face of Accelerate: events, projects, team directory, learning resources and recruitment. Built and maintained in the open by club members as a living portfolio of the community\u2019s engineering work.', tags: ['React', 'TypeScript', 'Tailwind CSS', 'Vite'], github_url: 'https://github.com/accelerate-rvce/accelerate-portal', featured: 1 },
  { slug: 'rvce-placement-observatory', title: 'RVCE Placement Observatory', description: 'An automated web scraper and data aggregator summarizing historical company hiring statistics, interview workflows, and salaries.', tags: ['Python', 'Selenium', 'Pandas', 'FastAPI'], github_url: 'https://github.com/accelerate-rvce/placement-observatory', featured: 1 },
  { slug: 'aura-audio-engine', title: 'Aura Audio Engine', description: 'A zero-latency, cloud-fallback audio synchronization layer designed to enable real-time music sharing across low-bandwidth environments.', tags: ['Go', 'WebRTC', 'React', 'Rust'], github_url: 'https://github.com/accelerate-rvce/aura-audio', featured: 1 },
  { slug: 'gitsec-cicd-guardian', title: 'GitSec CI/CD Guardian', description: 'A GitHub Action that automatically scans commits for API credentials, hardcoded keys, and dependency vulnerabilities in real-time.', tags: ['TypeScript', 'GitHub Actions', 'Docker', 'Security'], github_url: 'https://github.com/accelerate-rvce/gitsec-guardian', featured: 0 },
  { slug: 'devquest-hackathon-engine', title: 'DevQuest Hackathon Engine', description: 'An open-source custom hackathon portal with team matching, project submissions, and automatic judge-allocation algorithms.', tags: ['Next.js', 'PostgreSQL', 'Prisma', 'Tailwind CSS'], github_url: 'https://github.com/accelerate-rvce/devquest-engine', featured: 0 },
  { slug: 'edgecompute-iot', title: 'EdgeCompute-IoT', description: 'A lightweight message-broker protocol client built to handle lossy sensor data transmissions on Edge and IoT devices.', tags: ['C++', 'MQTT', 'ESP32', 'IoT'], github_url: 'https://github.com/accelerate-rvce/edgecompute-iot', featured: 0 }
];

export async function seedIfEmpty() {
  const count = (table) => db.prepare(`SELECT COUNT(*) AS c FROM ${table}`).get().c;

  if (count('events') === 0) {
    const stmt = db.prepare(`INSERT INTO events (slug,title,type,date_text,year,venue,description,long_description,image_url,link,registration_url,registration_status,status,featured,sort_order)
      VALUES (@slug,@title,@type,@date_text,@year,@venue,@description,@long_description,'',@link,'','none',@status,@featured,@sort_order)`);
    seedEvents.forEach((e, i) => stmt.run({ link: '', venue: '', long_description: '', featured: 0, registration_status: 'none', ...e, sort_order: i }));
    console.log(`[seed] inserted ${seedEvents.length} events`);
  }

  if (count('members') === 0) {
    const stmt = db.prepare(`INSERT INTO members (name,role,division,bio,photo_url,github,linkedin,instagram,sort_order)
      VALUES (@name,@role,@division,'','',@github,@linkedin,@instagram,@sort_order)`);
    seedMembers.forEach((m, i) => stmt.run({ github: '', linkedin: '', instagram: '', ...m, sort_order: i }));
    console.log(`[seed] inserted ${seedMembers.length} members`);
  }

  if (count('projects') === 0) {
    const stmt = db.prepare(`INSERT INTO projects (slug,title,description,long_description,tags,contributors,github_url,demo_url,image_url,featured,sort_order)
      VALUES (@slug,@title,@description,@long_description,@tags,'[]',@github_url,'','',@featured,@sort_order)`);
    seedProjects.forEach((p, i) => stmt.run({ long_description: '', featured: 0, ...p, tags: JSON.stringify(p.tags), sort_order: i }));
    console.log(`[seed] inserted ${seedProjects.length} projects`);
  }

  if (getSetting('recruitment_open') === null) {
    setSetting('recruitment_open', '0');
  }

  // Bootstrap admin from env on first boot.
  if (count('admins') === 0) {
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;
    if (email && password) {
      db.prepare('INSERT INTO admins (email, password_hash) VALUES (?, ?)').run(email.toLowerCase(), await hashPassword(password));
      console.log(`[seed] admin created for ${email}`);
    } else {
      console.warn('[seed] No admins exist and ADMIN_EMAIL/ADMIN_PASSWORD are not set — admin login will be unavailable until you set them and restart.');
    }
  }
}
