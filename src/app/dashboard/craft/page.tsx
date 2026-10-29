import { cookies } from "next/headers";

import { SplitStudioContainer } from "@/modules/craft/containers/split-studio.container";
import { ResumeRepository } from "@/modules/craft/repositories/resume.repository";
import type { ParsedResume } from "@/modules/craft/validators/resume.validator";
import connectDB from "@/shared/database/db";
import { verifyAccessToken, verifyRefreshToken } from "@/shared/lib/tokens";
import User from "@/shared/models/user.model";

export const instant = false;

const DEFAULT_RESUME: ParsedResume = {
  personalInfo: {
    name: "Abrar Aboobacker",
    email: "demo@teloscareer.dev",
    phone: "+1 (555) 019-2834",
    linkedin: "linkedin.com/in/abrar-ab",
    github: "github.com/Abrar-Aboobacker",
    summary:
      "Results-driven Full Stack AI Engineer experienced in scalable Next.js systems, real-time LLM inference pipelines, and distributed caching architectures.",
  },
  skills: [
    "TypeScript",
    "Next.js",
    "React",
    "Node.js",
    "MongoDB",
    "Python",
    "Tailwind CSS",
    "Redis",
  ],
  categorizedSkills: {
    languages: ["TypeScript", "JavaScript", "Python", "SQL"],
    frameworks: ["Next.js (App Router)", "React 19", "Node.js", "Express", "Tailwind CSS"],
    developerTools: ["MongoDB Atlas", "Redis", "Docker", "Git", "Google Gemini SDK", "Turbopack"],
  },
  experience: [
    {
      company: "Telos AI Labs",
      role: "Lead Full Stack AI Engineer",
      duration: "2023 - Present",
      bullets: [
        "Architected low-latency AI interview simulation platform handling multi-turn conversational turns with <800ms stream latency.",
        "Engineered deterministic ATS parsing and semantic keyword matching pipeline utilizing vector embeddings and cosine similarity.",
        "Implemented distributed Redis token-bucket rate limiter across edge middleware, slashing server response latency by 65%.",
      ],
    },
    {
      company: "Cognitive Systems Inc.",
      role: "Software Engineer",
      duration: "2021 - 2023",
      bullets: [
        "Developed responsive web applications using React, Next.js, and TypeScript serving 100k+ monthly active users.",
        "Refactored legacy REST APIs into modular microservices, reducing payload size by 40% and improving test coverage to 92%.",
      ],
    },
  ],
  projects: [
    {
      name: "Distributed Vector ATS Engine",
      role: "Creator",
      duration: "2024",
      description: "Deterministic ATS parsing and semantic resume match scorer.",
      bullets: [
        "Parsed raw multi-page PDFs with zero hallucination using Gemini 2.0 and cosine similarity indexing.",
      ],
      technologies: ["Next.js", "TypeScript", "MongoDB", "Gemini 2.0 Flash"],
    },
  ],
  education: [
    {
      institution: "University of Calicut",
      degree: "Bachelor of Technology in Computer Science",
      year: "2021",
    },
  ],
};

export default async function CraftStudioPage() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken")?.value;
  const refreshToken = cookieStore.get("refreshToken")?.value;

  let userId: string | undefined;

  if (accessToken) {
    const payload = await verifyAccessToken(accessToken);
    if (payload?.userId) userId = payload.userId;
  }
  if (!userId && refreshToken) {
    const payload = await verifyRefreshToken(refreshToken);
    if (payload?.userId) userId = payload.userId;
  }

  let initialData: ParsedResume = DEFAULT_RESUME;
  let targetRole = "Full Stack AI Engineer";

  if (userId) {
    await connectDB();
    const [userDoc, resumeDoc] = await Promise.all([
      User.findById(userId).select("targetRole").lean(),
      ResumeRepository.getByUserId(userId),
    ]);

    if (userDoc?.targetRole) {
      targetRole = userDoc.targetRole;
    }

    if (resumeDoc?.parsedData) {
      initialData = {
        personalInfo: {
          name: userDoc ? "Abrar Aboobacker" : "",
          email: "demo@teloscareer.dev",
          phone: "+1 (555) 019-2834",
          linkedin: "linkedin.com/in/abrar-ab",
          github: "github.com/Abrar-Aboobacker",
          summary: DEFAULT_RESUME.personalInfo.summary,
        },
        skills: resumeDoc.parsedData.skills || DEFAULT_RESUME.skills,
        categorizedSkills: DEFAULT_RESUME.categorizedSkills,
        experience: resumeDoc.parsedData.experience?.map((e) => ({
          company: e.company,
          role: e.role,
          duration: e.duration,
          bullets: e.bullets,
        })) || DEFAULT_RESUME.experience,
        projects: (resumeDoc.parsedData.projects as unknown as ParsedResume["projects"]) || DEFAULT_RESUME.projects,
        education: resumeDoc.parsedData.education?.map((e) => ({
          institution: e.institution,
          degree: e.degree,
          year: e.year,
        })) || DEFAULT_RESUME.education,
      };
    }
  }

  return <SplitStudioContainer initialData={initialData} targetRole={targetRole} />;
}
