import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import connectDB from "@/shared/database/db";
import MockInterview from "@/shared/models/interview.model";
import Resume from "@/shared/models/resume.model";
import Roadmap from "@/shared/models/roadmap.model";
import User from "@/shared/models/user.model";

const TEST_EMAIL = "demo@teloscareer.dev";

async function seed() {
  console.log("🌱 Starting TelosCareer Database Seed...");

  try {
    await connectDB();
    console.log(" Connected to MongoDB Atlas successfully.");

    // 1. Locate and clean existing test records for demo user
    const existingUser = await User.findOne({ email: TEST_EMAIL });
    if (existingUser) {
      console.log(`🧹 Cleaning prior test records for ${TEST_EMAIL}...`);
      await Promise.all([
        Resume.deleteMany({ userId: existingUser._id }),
        Roadmap.deleteMany({ userId: existingUser._id }),
        MockInterview.deleteMany({ userId: existingUser._id }),
        User.deleteOne({ _id: existingUser._id }),
      ]);
    }

    // 2. Create test user
    const passwordHash = await bcrypt.hash("TelosPass123!", 10);
    const testUser = await User.create({
      name: "Abrar Aboobacker",
      email: TEST_EMAIL,
      passwordHash,
      role: "user",
      targetRole: "Full Stack AI Engineer",
    });
    console.log(` Created test user: ${testUser.name} (${testUser._id})`);

    // 3. Create linked Resume
    const resume = await Resume.create({
      userId: testUser._id,
      title: "Full Stack AI Engineer Master Resume",
      targetRole: "Full Stack AI Engineer",
      rawText:
        "Full stack engineer with deep experience in TypeScript, Next.js, Python, MongoDB, and LLM integrations.",
      parsedData: {
        skills: ["TypeScript", "Next.js", "React", "Node.js", "MongoDB", "Python", "Tailwind CSS"],
        experience: [
          {
            company: "Telos AI Labs",
            role: "Lead Full Stack Engineer",
            duration: "2023 - Present",
            bullets: [
              "Architected low-latency AI interview simulation platform with Next.js and MongoDB.",
              "Designed semantic ATS scoring pipeline utilizing vector embeddings and cosine similarity.",
            ],
          },
        ],
        education: [
          {
            institution: "University of Calicut",
            degree: "Bachelor of Technology in Computer Science",
            year: "2023",
          },
        ],
      },
      atsScore: 88,
    });
    console.log(` Created Resume: "${resume.title}" (${resume._id})`);

    // 4. Create linked Roadmap with 2 differentiator skills
    const roadmap = await Roadmap.create({
      userId: testUser._id,
      targetRole: "Full Stack AI Engineer",
      matchPercentage: 82,
      missingSkills: [
        {
          skill: "Redis Caching",
          tier: "differentiator",
          rationale:
            "Essential for sub-millisecond session state management, rate limiting, and reducing LLM inference roundtrips.",
          miniProject:
            "Build an in-memory distributed token bucket rate limiter and response cache for high-throughput AI API routes.",
          interviewPitch:
            "Implemented Redis caching layer across edge middleware, slashing server response latency by 65% under concurrent load.",
        },
        {
          skill: "RAG Vector Search",
          tier: "differentiator",
          rationale:
            "Critical for grounding LLM generation in domain knowledge and preventing hallucinations in ATS semantic ranking.",
          miniProject:
            "Develop a hybrid lexical and vector semantic search pipeline with MongoDB Atlas Vector Search and Gemini embeddings.",
          interviewPitch:
            "Engineered an Atlas Vector Search pipeline indexing candidate profiles, improving semantic retrieval recall by 40%.",
        },
      ],
      weeklySprints: [
        {
          week: 1,
          focus: "Distributed Cache Invalidation & Session State",
          deliverable: "Redis cluster setup with multi-tenant key eviction policies",
        },
        {
          week: 2,
          focus: "Vector Embeddings & Hybrid Search",
          deliverable: "End-to-end RAG retriever grounded against software engineering JD corpora",
        },
      ],
    });
    console.log(` Created Roadmap (${roadmap._id}) with ${roadmap.missingSkills.length} differentiator skills.`);

    // 5. Create linked MockInterview with STAR rubric scores
    const interview = await MockInterview.create({
      userId: testUser._id,
      jobRole: "Full Stack AI Engineer",
      status: "completed",
      overallScore: 82,
      starRubric: {
        situation: 8,
        task: 9,
        action: 8.5,
        result: 7.5,
      },
      feedbackSummary:
        "Strong articulation of system trade-offs and architectural decisions. Result section could be improved with more hard production metrics.",
      turns: [
        {
          role: "ai",
          content:
            "Can you describe a challenging scenario where an AI agent pipeline failed or produced hallucinations, and how you resolved it?",
          timestamp: new Date(Date.now() - 1000 * 60 * 10),
        },
        {
          role: "candidate",
          content:
            "In our resume parsing pipeline, unstructured PDF layouts led to hallucinations in experience dates. I implemented deterministic section splitting before sending chunks to Gemini with strict Zod JSON schemas.",
          timestamp: new Date(Date.now() - 1000 * 60 * 8),
        },
      ],
    });
    console.log(` Created MockInterview (${interview._id}) with STAR scores.`);

    // 6. Query and populate relational references to verify foreign keys
    console.log("\n🔍 Verifying Foreign Key Relations via .populate('userId', 'name email')...");

    const populatedRoadmap = await Roadmap.findById(roadmap._id).populate(
      "userId",
      "name email"
    );
    console.log("\n--- Populated Roadmap ---");
    console.log(JSON.stringify(populatedRoadmap, null, 2));

    const populatedInterview = await MockInterview.findById(interview._id).populate(
      "userId",
      "name email"
    );
    console.log("\n--- Populated MockInterview ---");
    console.log(JSON.stringify(populatedInterview, null, 2));

    console.log("\n✅ Database seeding and relationship verification completed successfully!");
  } catch (error) {
    console.error("❌ Seeding failed with error:", error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log("🔌 Disconnected cleanly from MongoDB.");
    process.exit(0);
  }
}

seed();
