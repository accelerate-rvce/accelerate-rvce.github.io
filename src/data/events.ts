export type EventStatus = 'upcoming' | 'completed';
export type RegistrationStatus = 'open' | 'closed' | 'none';

export interface ClubEvent {
  id: string;
  slug: string;
  year: string;
  date: string;
  title: string;
  type: 'Hackathon' | 'Workshop' | 'Bootcamp' | 'Session' | 'Competition' | string;
  description: string;
  longDescription?: string;
  venue?: string;
  image?: string;
  /** Legacy/recap link (internal gallery or external recap) */
  link?: string;
  registrationUrl?: string;
  registrationStatus: RegistrationStatus;
  featured?: boolean;
  status: EventStatus;
}

export const events: ClubEvent[] = [
  {
    id: "hack4sdg-2026",
    slug: "hack4sdg",
    year: "2026",
    date: "September 26, 2026",
    title: "HACK4SDG Ideathon",
    type: "Competition",
    description: "Accelerate's ideathon where student teams pitched tech solutions mapped to the UN Sustainable Development Goals — judged live with audience Q&A. See the photo gallery.",
    longDescription:
      "HACK4SDG is Accelerate's ideathon where student teams pitch technology-driven solutions mapped to the UN Sustainable Development Goals. Teams presented working prototypes and slide decks to a judging panel — from lost-and-found networks and green-shift infrastructure ideas to AI-assisted learning tools — followed by an open Q&A with the audience.",
    venue: "RV College of Engineering, Bengaluru",
    link: "/events/hack4sdg",
    registrationStatus: "none",
    featured: true,
    status: "completed"
  },
  {
    id: "hack-rvce-2026",
    slug: "accelerate-hackathon-2026",
    year: "2026",
    date: "March 14-15, 2026",
    title: "Accelerate Hackathon 2026",
    type: "Hackathon",
    description: "The flagship annual hackathon of RVCE bringing together 300+ students to build solutions for real-world municipal and enterprise challenges.",
    venue: "RV College of Engineering, Bengaluru",
    registrationStatus: "none",
    status: "upcoming"
  },
  {
    id: "rust-bootcamp-2026",
    slug: "rust-systems-bootcamp-2026",
    year: "2026",
    date: "February 10-12, 2026",
    title: "Rust Systems Programming Bootcamp",
    type: "Bootcamp",
    description: "A hands-on, deep-dive bootcamp covering ownership, borrowing, concurrency, and WebAssembly compilation in Rust.",
    registrationStatus: "none",
    status: "upcoming"
  },
  {
    id: "web3-summit-2025",
    slug: "decentralized-web3-summit-2025",
    year: "2025",
    date: "October 18, 2025",
    title: "Decentralized Systems & Web3 Summit",
    type: "Session",
    description: "A structured masterclass introducing smart contract security auditing, gas optimizations, and decentralized oracle integration.",
    registrationStatus: "none",
    status: "completed"
  },
  {
    id: "open-source-october-2025",
    slug: "open-source-october-2025",
    year: "2025",
    date: "October 1-31, 2025",
    title: "Open Source October",
    type: "Session",
    description: "A month-long campaign guiding students on git workflows, contributing to public packages, and creating robust PRs.",
    link: "https://github.com/accelerate-rvce",
    registrationStatus: "none",
    status: "completed"
  },
  {
    id: "cloud-native-workshop-2025",
    slug: "cloud-native-k8s-2025",
    year: "2025",
    date: "August 24, 2025",
    title: "Cloud Native Deployments with K8s",
    type: "Workshop",
    description: "Hands-on session on container orchestration, service meshes, helm charts, and continuous integration pipelines.",
    registrationStatus: "none",
    status: "completed"
  },
  {
    id: "competitive-prog-2024",
    slug: "algorithmic-code-sprint-2024",
    year: "2024",
    date: "November 5, 2024",
    title: "Algorithmic Code Sprint",
    type: "Competition",
    description: "Intense competitive programming arena testing dynamic programming, graph traversal, and mathematical optimization algorithms.",
    registrationStatus: "none",
    status: "completed"
  }
];
