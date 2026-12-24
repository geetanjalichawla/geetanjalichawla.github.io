export const profile = {
  name: "Geetanjali Chawla",
  tagline: "Full stack developer building web apps, payment systems and AI features.",
  url: "https://geetanjali-chawla.vercel.app",
  email: "geetanjalichawla1919@gmail.com",
  phone: "+91 99903 54632",
  resume: "/Geetanjali_Chawla_Resume.pdf",
  links: [
    { label: "LinkedIn", href: "https://linkedin.com/in/geetanjalichawla" },
    { label: "GitHub", href: "https://github.com/geetanjalichawla" },
    { label: "LeetCode", href: "https://leetcode.com/geetanjalichawla" },
  ],
};

export const phoneHref = `tel:${profile.phone.replaceAll(" ", "")}`;

export const nav = [
  ["Results", "#results"],
  ["AI work", "#ai"],
  ["Projects", "#projects"],
  ["Skills", "#skills"],
  ["Experience", "#path"],
  ["Contact", "#contact"],
] as const;

export type Diagram = {
  label: string;
  paths: string[];
  /** x, y, width, text */
  boxes: [number, number, number, string][];
};

export type Project = {
  title: string;
  text: string;
  stats: { value: string; label: string }[];
  diagram: Diagram;
};

export const projects: Project[] = [
  {
    title: "Midas Jackpot",
    text: "A casino management system. I designed backend services for payments and player workflows across 4–5 services, with BTCPay and 3–4 payment providers.",
    stats: [
      { value: "70–80%", label: "fewer duplicate transactions" },
      { value: "30–40%", label: "fewer dependency failures" },
    ],
    diagram: {
      label: "Payment providers flow through RabbitMQ to the balance",
      paths: ["M80 60C190 60 170 150 280 150H480", "M80 150H480", "M80 240C190 240 170 150 280 150H480"],
      boxes: [
        [84, 60, 120, "BTCPay"],
        [84, 150, 120, "Providers"],
        [84, 240, 120, "Webhooks"],
        [290, 150, 130, "RabbitMQ"],
        [474, 150, 120, "Balance"],
      ],
    },
  },
  {
    title: "Casino platforms backend",
    text: "One shared architecture for Wish Jackpot, Kirin Sweeps and Monkey Temple, with BullMQ jobs and Redis locking across 6–8 critical jobs.",
    stats: [
      { value: "200–300+", label: "more transactions per minute" },
      { value: "25%", label: "better performance" },
    ],
    diagram: {
      label: "Three platforms connect to one shared backend",
      paths: ["M100 55C260 55 230 150 440 150", "M100 150H440", "M100 245C260 245 230 150 440 150"],
      boxes: [
        [104, 55, 160, "Wish Jackpot"],
        [104, 150, 160, "Kirin Sweeps"],
        [104, 245, 160, "Monkey Temple"],
        [445, 150, 170, "Shared backend"],
      ],
    },
  },
];

export const skillGroups = [
  ["Frontend", "React.js, Next.js, Redux, TypeScript, Tailwind CSS"],
  ["Backend", "Node.js, NestJS, Express.js, FastAPI, Python, Java"],
  ["Data and messaging", "PostgreSQL, MongoDB, Redis, Kafka, RabbitMQ, BullMQ"],
  ["Cloud and AI", "AWS, Docker, Kubernetes, LangChain, Pinecone, LLM APIs"],
] as const;

export const sphereSkills = [
  "React", "Next.js", "TypeScript", "Node.js", "NestJS", "Python", "FastAPI", "Java",
  "PostgreSQL", "MongoDB", "Redis", "Kafka", "RabbitMQ", "BullMQ", "AWS", "Docker",
  "Kubernetes", "LangChain", "Pinecone", "RAG", "Redux", "Tailwind CSS", "Express.js", "Git",
];

export const jobs = [
  {
    company: "Devo",
    role: "Software Developer",
    dates: "Jul 2026 – Nov 2026",
    text: "Backend services and Python integrations for a cloud-native SIEM/SOAR security platform, Java modules, and an AI-powered workflow generator.",
  },
  {
    company: "Gamemano",
    role: "Software Developer",
    dates: "Feb 2024 – Jul 2026",
    text: "Platform re-architecture, payment workflows, event-driven services with Kafka and RabbitMQ, monitoring with Sentry, and an AI support assistant.",
  },
  {
    company: "Webient Technologies",
    role: "Software Developer",
    dates: "May 2023 – Feb 2024",
    text: "MERN stack features for a platform supporting 40K+ users and 1K+ providers.",
  },
  {
    company: "Daylogics Infotech",
    role: "Software Developer Intern",
    dates: "Oct 2022 – Apr 2023",
    text: "Reusable JWT authentication and user management modules, reducing development time by 40%.",
  },
];
