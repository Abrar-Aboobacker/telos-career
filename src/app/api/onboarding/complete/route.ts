import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { completeOnboardingSchema } from "@/modules/onboarding/validators/onboarding.validator";
import connectDB from "@/shared/database/db";
import { verifyAccessToken, verifyRefreshToken } from "@/shared/lib/tokens";
import Roadmap from "@/shared/models/roadmap.model";
import User from "@/shared/models/user.model";

const DEFAULT_STUDENT_SPRINTS = [
  {
    week: 1,
    focus: "Language Fundamentals, Data Structures & Git Workflow",
    deliverable: "Deploy clean TypeScript algorithmic utilities repository with automated unit tests.",
    keyConcepts: ["TypeScript Types", "Memory & Scope", "Git Feature Branches", "Unit Testing"],
    estimatedHours: 15,
  },
  {
    week: 2,
    focus: "Modern Framework Architecture & REST API Engineering",
    deliverable: "Build and document an authenticated RESTful service with input validation.",
    keyConcepts: ["Next.js App Router", "Server Actions", "Zod Validation", "JWT Authentication"],
    estimatedHours: 20,
  },
  {
    week: 3,
    focus: "Database Modeling, Aggregations & Query Performance",
    deliverable: "Implement relational/document schema with indexes and caching layer.",
    keyConcepts: ["Mongoose Schemas", "Compound Indexes", "Aggregation Pipelines", "Redis Caching"],
    estimatedHours: 18,
  },
  {
    week: 4,
    focus: "System Architecture, Docker Packaging & CI/CD Deployment",
    deliverable: "Containerize the full-stack system and deploy to cloud with automated deployment.",
    keyConcepts: ["Dockerfile Multi-stage", "CI/CD Actions", "Cloud Hosting", "Observability"],
    estimatedHours: 20,
  },
];

const DEFAULT_STUDENT_SKILLS = [
  {
    skill: "TypeScript Systems Architecture",
    tier: "baseline" as const,
    rationale: "Required foundation for high-scale enterprise frontend and backend microservices.",
    whyCrucial: "Eliminates runtime exceptions and enables strict typing across full-stack applications.",
    miniProject: "Build a type-safe API client and validator package.",
    interviewPitch: "I architect systems with end-to-end type safety from database schemas to client components.",
  },
  {
    skill: "Distributed Cache & Database Optimization",
    tier: "differentiator" as const,
    rationale: "Separates junior coders from production-ready systems engineers.",
    whyCrucial: "Essential for handling high-concurrency read/write bursts without database failure.",
    miniProject: "Implement a sliding-window rate limiter and cache stampede protector.",
    interviewPitch: "I optimize query access patterns using compound indexes and cache layers to maintain sub-50ms response times.",
  },
];

export async function POST(req: NextRequest) {
  try {
    const accessToken = req.cookies.get("accessToken")?.value;
    const refreshToken = req.cookies.get("refreshToken")?.value;

    let userId: string | undefined;
    if (accessToken) {
      const accessPayload = await verifyAccessToken(accessToken);
      if (accessPayload?.userId) userId = accessPayload.userId;
    }
    if (!userId && refreshToken) {
      const refreshPayload = await verifyRefreshToken(refreshToken);
      if (refreshPayload?.userId) userId = refreshPayload.userId;
    }

    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized: Active session required" },
        { status: 401 }
      );
    }

    const body = (await req.json()) as unknown;
    const parsed = completeOnboardingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid onboarding payload" },
        { status: 400 }
      );
    }

    const { persona, targetRole, experienceLevel, discoveryAnswers } = parsed.data;

    await connectDB();

    await User.findByIdAndUpdate(userId, {
      $set: {
        persona,
        targetRole,
        experienceLevel: experienceLevel || (persona === "student" ? "fresher" : "1-3yrs"),
        onboardingCompleted: true,
        discoveryAnswers: discoveryAnswers || {},
      },
    });

    // For students without an existing roadmap, seed the foundational progression
    if (persona === "student") {
      const existingRoadmap = await Roadmap.findOne({ userId });
      if (!existingRoadmap) {
        await Roadmap.create({
          userId,
          targetRole,
          matchPercentage: 45,
          matchedSkills: ["Web Basics", "Logical Aptitude"],
          missingSkills: DEFAULT_STUDENT_SKILLS,
          weeklySprints: DEFAULT_STUDENT_SPRINTS,
        });
      }
    }

    return NextResponse.json(
      {
        success: true,
        redirectUrl: "/dashboard",
      },
      { status: 200 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to complete onboarding";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

