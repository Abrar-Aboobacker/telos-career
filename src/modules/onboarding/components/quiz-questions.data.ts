export interface QuizOption {
  label: string;
  value: string;
}

export interface QuizQuestion {
  id: "q1" | "q2" | "q3" | "q4" | "q5";
  title: string;
  description: string;
  options: QuizOption[];
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: "q1",
    title: "What kind of work excites you the most?",
    description: "Think about what you'd naturally enjoy spending 6-8 hours doing each day.",
    options: [
      { label: "Building beautiful, interactive user interfaces and web apps", value: "visual_ui" },
      { label: "Designing backend server logic, databases, APIs, and microservices", value: "backend_systems" },
      { label: "Working with data patterns, AI models, math, and intelligent automation", value: "ai_data" },
      { label: "Cloud infrastructure, server automation, deployment pipelines, and scaling", value: "cloud_devops" },
    ],
  },
  {
    id: "q2",
    title: "How do you prefer solving problems?",
    description: "Your natural approach to untangling complexity.",
    options: [
      { label: "Immediate visual feedback — tweaking design, layout, and seeing real-time results", value: "visual_feedback" },
      { label: "Abstract puzzle-solving — tracing algorithms, data structures, and edge cases", value: "algorithmic_logic" },
      { label: "Experimentation — testing hypotheses, analyzing datasets, and tuning models", value: "empirical_data" },
      { label: "Systems thinking — diagnosing bottlenecks, reliability, and security gaps", value: "systems_diagnostics" },
    ],
  },
  {
    id: "q3",
    title: "What is your current technical background?",
    description: "We calibrate your starter roadmap based on your current baseline.",
    options: [
      { label: "Complete beginner (Non-IT or zero previous programming exposure)", value: "complete_beginner" },
      { label: "Foundational knowledge (know basic loops, variables in Python/C/Java)", value: "basic_fundamentals" },
      { label: "CS / Engineering student or graduate looking for industry-ready skills", value: "cs_graduate" },
    ],
  },
  {
    id: "q4",
    title: "How many hours can you dedicate each week?",
    description: "Sets the pace and weekly deliverable intensity.",
    options: [
      { label: "10–15 hours / week (Balanced pace alongside college or work)", value: "part_time_15h" },
      { label: "25–40+ hours / week (Full-time intensive bootcamp pace)", value: "full_time_intensive" },
    ],
  },
  {
    id: "q5",
    title: "What is your primary milestone right now?",
    description: "Shapes the portfolio projects we prioritize for you.",
    options: [
      { label: "Landing my first high-paying software engineering job", value: "first_job" },
      { label: "Global remote work or high-ticket freelance projects", value: "freelance_remote" },
      { label: "Building my own SaaS product or startup from scratch", value: "startup_saas" },
    ],
  },
];

