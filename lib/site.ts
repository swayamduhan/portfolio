import type { PatternName } from "./patterns";

export const EMAIL = "workplace.swayam@gmail.com";

export const SOCIALS = [
  { label: "GH", name: "GitHub", href: "https://github.com/swayamduhan" },
  { label: "X", name: "X", href: "https://x.com/swayam0d" },
  { label: "LC", name: "LeetCode", href: "https://leetcode.com/u/swayamduhan" },
] as const;

/** Cycled under the hero name. Add freely - the transition adapts to length. */
export const ROLES = [
  "HELLOOOOO :3",
  "Design Engineer",
  "Click / Hover on the Game of Life behind me btw",
  "Outside the cage of limiting beliefs",
  "Building from commits to customers"
] as const;

export interface Project {
  id: string;
  title: string;
  outcome: string;
  role: string;
  year: string;
  pattern: PatternName;
  detail: string;
  tags: string[];
  /**
   * TODO(swayam): swap "#" for the real URLs. While a value is "#" the button
   * still renders, but dimmed and inert - so nothing ships as a link that
   * silently jumps to the top of the page.
   */
  repo?: string;
  live?: string;
}

/** A link slot that is visible but not yet wired up. */
export const PLACEHOLDER_LINK = "#";

/**
 * Rendered markdown bodies, keyed by project id. Declared here rather than in
 * lib/projectContent.ts so client components can reference the type without
 * importing a server-only module.
 */
export type ProjectBodies = Record<string, string>;

/**
 * Copy is verbatim from the brief. Tags are corrected against the resume where
 * the two disagreed (Blinkpay queues on Redis not Kafka; LinkUp is React on
 * EC2; Skytrack is a Next.js/Puppeteer scraper, not Go).
 */
export const PROJECTS: Project[] = [
  {
    id: "hylis",
    title: "HyLIS",
    outcome: "Hybrid database search engine — B+tree, learned indexing, vector search",
    role: "Systems · Search",
    year: "2026",
    pattern: "toad",
    detail:
      "A search engine that mixes exact B+tree lookups, learned indexes, and vector similarity in one query path.",
    tags: ["C/C++", "Python", "PyTorch", "HNSW", "B+Tree"],
    repo: "https://github.com/swayamduhan/hylis",
    live: "https://hylis.swym.site",
  },
  {
    id: "blinkpay",
    title: "Blinkpay",
    outcome: "Industrial-grade payment application",
    role: "Full-Stack · Payments",
    year: "2024",
    pattern: "glider",
    detail:
      "Handles settlement, reconciliation and payment failure-safeguards with the throughput guarantees you’d expect from a bank, not a startup demo.",
    tags: ["Go", "PostgreSQL", "gRPC", "Redis", "Turborepo"],
    repo: "https://github.com/swayamduhan/blinkpay",
    live: "blinkpay.swym.site",
  },
  {
    id: "linkup",
    title: "LinkUp",
    outcome: "P2P random WebRTC calling",
    role: "Full-Stack · Realtime",
    year: "2025",
    pattern: "lwss",
    detail:
      "Matches strangers into peer-to-peer video calls with no relay server in the happy path — signaling only, media stays P2P.",
    tags: ["WebRTC", "WebSockets", "React", "CoTurn", "EC2"],
    repo: "https://github.com/swayamduhan/linkup",
    live: "https://linkup.swym.site",
  },
  {
    id: "experimental-gallery",
    title: "Experimental Gallery",
    outcome: "A running log of design experimentals",
    role: "Design · R&D",
    year: "~",
    pattern: "beacon",
    detail:
      "A running log of interaction and rendering experiments — some load-bearing ideas, some just for the fun of the physics.",
    tags: ["Three.js", "GLSL", "GSAP", "Motion"],
    repo: "https://github.com/swayamduhan/experimentals",
    live: "https://experimentals.swym.site",
  },
  {
    id: "skytrack",
    title: "Skytrack",
    outcome: "Flight scraper that notifies you on price drops",
    role: "Full-Stack · Automation",
    year: "2024",
    pattern: "blinker",
    detail:
      "Watches routes around the clock and pings the moment a fare drops below your threshold.",
    tags: ["Next.js", "Puppeteer", "PostgreSQL", "Prisma", "Docker"],
    repo: "https://github.com/swayamduhan/skytrack",
    live: "https://skytrack.swym.site",
  },
];

export interface StackGroup {
  label: string;
  tools: string[];
}

/** Grouped to match the resume's own taxonomy, so the two read consistently. */
export const STACK: StackGroup[] = [
  {
    label: "Languages",
    tools: ["Go", "TypeScript", "JavaScript", "C/C++", "SQL", "GLSL", "HTML", "CSS"],
  },
  {
    label: "Frameworks",
    tools: [
      "Next.js",
      "React",
      "Tailwind CSS",
      "Three.js",
      "Echo",
      "Hono.js",
      "Express.js",
      "Gorilla WS",
      "GSAP",
      "Motion",
      "Prisma ORM",
      "Jotai",
      "Zustand",
      "Cannon.js",
    ],
  },
  {
    label: "Data",
    tools: ["PostgreSQL", "MongoDB", "Redis", "Kafka"],
  },
  {
    label: "Infra",
    tools: [
      "Docker",
      "Kubernetes",
      "Nginx",
      "Terraform",
      "AWS",
      "GCP",
      "Azure",
      "gRPC",
      "REST APIs",
      "WebSockets",
      "WebRTC",
    ],
  },
  {
    label: "Tooling",
    tools: ["Git", "GitHub Actions", "Jenkins CI/CD", "Turborepo", "Figma"],
  },
  {
    label: "Other",
    tools: ["OAuth", "JWT", "CMS", "Cookies"],
  },
];
