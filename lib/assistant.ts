export type Widget =
  | { type: "tags"; items: string[] }
  | { type: "meter"; rows: { label: string; width: number; value: string; muted?: boolean }[] }
  | { type: "contact" }
  | { type: "email" }
  | { type: "resume" };

export type Answer = {
  /** Text of the suggestion button, if the answer has one. */
  suggestion?: string;
  keywords: string;
  status: string;
  text: string;
  widget?: Widget;
};

export const answers: Answer[] = [
  {
    suggestion: "What did you fix?",
    keywords: "fix gamemano fail reliab platform result achiev impact performance",
    status: "Reading experience at Gamemano",
    text: "I re-architected a failing production platform in Node.js and TypeScript. Asynchronous workflows and idempotency brought failures down from 15–20% to 2–3%.",
    widget: {
      type: "meter",
      rows: [
        { label: "Before", width: 88, value: "15–20%", muted: true },
        { label: "After", width: 13, value: "2–3%" },
      ],
    },
  },
  {
    suggestion: "Show me your AI work",
    keywords: "ai llm rag langchain gpt chat assistant machine intelligence prompt claude",
    status: "Finding AI projects",
    text: "I built an AI workflow generator at Devo that turns plain language into security automations, and a RAG support assistant for players at Gamemano.",
    widget: { type: "tags", items: ["LangChain", "Pinecone", "RAG", "LLM APIs", "Claude Code", "Cursor"] },
  },
  {
    suggestion: "Can you build frontends?",
    keywords: "front react next ui interface css tailwind redux design html website web",
    status: "Checking frontend skills",
    text: "Yes. I work with React.js and Next.js in TypeScript, with Redux and Tailwind CSS. At Webient I built MERN stack features for a platform with 40K+ users.",
    widget: { type: "tags", items: ["React.js", "Next.js", "TypeScript", "Redux", "Tailwind CSS"] },
  },
  {
    suggestion: "How do you handle payments?",
    keywords: "pay transaction btcpay money duplicate idempot casino midas jackpot",
    status: "Tracing payment workflows",
    text: "I build payment flows that survive retries. On BTCPay workflows, transaction failures fell by 90%, and on Midas Jackpot duplicate transactions fell by 70–80%.",
    widget: { type: "tags", items: ["Idempotency keys", "Retries", "Webhooks", "RabbitMQ"] },
  },
  {
    suggestion: "How can I contact you?",
    keywords: "contact email phone number mobile hire reach call linkedin github talk available job",
    status: "Opening contact details",
    text: "You can email or call me. I’m also on LinkedIn and GitHub.",
    widget: { type: "contact" },
  },
  {
    keywords: "experience work company career devo webient daylogics years job history",
    status: "Reading career history",
    text: "I have 4+ years of experience across Devo, Gamemano, Webient Technologies and Daylogics Infotech.",
    widget: { type: "tags", items: ["Devo, 2026", "Gamemano, 2024–2026", "Webient, 2023–2024", "Daylogics, 2022–2023"] },
  },
  {
    keywords: "resume cv download pdf",
    status: "Opening my resume",
    text: "Here is my resume as a PDF.",
    widget: { type: "resume" },
  },
  {
    keywords: "education study degree college university mca bca school",
    status: "Reading education",
    text: "I completed an MCA at Lovely Professional University in 2026, after a BCA at Indira Gandhi National Open University.",
  },
  {
    keywords: "skill stack tool tech language backend database node python java cloud aws docker",
    status: "Mapping the stack",
    text: "My core stack is TypeScript, Node.js, NestJS and Python, with React and Next.js on the front and PostgreSQL, MongoDB and Redis behind it.",
    widget: { type: "tags", items: ["Kafka", "RabbitMQ", "BullMQ", "AWS", "Docker", "Kubernetes"] },
  },
];

const fallback: Answer = {
  keywords: "",
  status: "Searching my resume",
  text: "I don’t have a prepared answer for that. Try asking about my AI work, payments, frontend skills or experience, or email me directly.",
  widget: { type: "email" },
};

/** Picks the prepared answer whose keywords match the most words of the question. */
export function findAnswer(question: string): Answer {
  const words = question.toLowerCase().match(/[a-z]+/g) ?? [];
  let best = fallback;
  let bestScore = 0;
  for (const answer of answers) {
    const keys = answer.keywords.split(" ");
    const score = words.filter((w) => keys.some((k) => k === w || (k.length > 2 && w.startsWith(k)))).length;
    if (score > bestScore) [best, bestScore] = [answer, score];
  }
  return best;
}
