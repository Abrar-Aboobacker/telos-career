# TelosCareer — End-to-End User Perspective Workflow & Verification Guide

This document maps out the complete user journey through TelosCareer, from account onboarding to post-interview telemetry evaluation. It serves as an architectural walkthrough and verification manual for candidate experience validation and feature improvement proposals.

---

## 1. High-Level User Journey Architecture

```mermaid
flowchart TD
    A["Landing Page (/)"] --> B["Registration (/register)"]
    B --> C["Command Center (/dashboard)"]
    
    subgraph Phase1["Phase 1: Resume Engineering"]
        C --> D["TelosCraft (/dashboard/craft)"]
        D --> D1["Upload PDF Resume"]
        D1 --> D2["Gemini Parsing & Structure Extraction"]
        D2 --> D3["Google XYZ Bullet Refiner"]
        D2 --> D4["Tailored AI Cover Letter Generator"]
    end
    
    subgraph Phase2["Phase 2: Semantic Gap Analysis"]
        C --> E["TelosDelta (/dashboard/delta)"]
        E --> E1["Submit Job Description & Target Role"]
        E1 --> E2["Dense Vector Embedding (768-dim)"]
        E2 --> E3["Cosine Similarity + Keyword Overlap ATS Score"]
        E3 --> E4["Tiered Competency Gap Stratification"]
        E4 --> E5["Milestone 4-Week Sprint Progression"]
    end
    
    subgraph Phase3["Phase 3: Adaptive Interview Simulation"]
        C --> F["TelosSim Launchpad (/dashboard/sim)"]
        F --> F1["Select Role & Difficulty"]
        F1 --> F2["Sim Studio (/dashboard/sim/:id)"]
        F2 --> F3["Real-time Waveform Audio Visualizer"]
        F3 --> F4["Browser Voice STT / TTS & Probing Turns"]
        F4 --> F5["Conclude Interview Session"]
    end
    
    subgraph Phase4["Phase 4: Telemetry & Evaluation"]
        F5 --> G["Evaluation Report (/dashboard/sim/:id/report)"]
        G --> G1["Staff Bar Raiser STAR Rubric (0-10)"]
        G1 --> G2["Recharts STAR Radar Chart"]
        G1 --> G3["Annotated Transcript (Strong vs. Needs Work)"]
        G3 --> C
    end
```

---

## 2. Phase-by-Phase User Experience Walkthrough

### Phase 0: Identity Onboarding & Session Establishment
- **Route**: `/register` & `/login`
- **User Perspective**:
  1. The user visits the root application and clicks **"Get Started"** or navigates directly to `/register`.
  2. The registration form requests:
     - **Full Name** (e.g., `Alex Chen`)
     - **Target Role** (e.g., `Staff AI Systems Engineer`)
     - **Email Address**
     - **Password** (min 8 characters)
  3. Upon clicking **"Create Free Account"**, an animated loading spinner indicates credential hashing and session initialization.
- **Behind the Scenes**:
  - `POST /api/auth/register` hashes the password with `bcryptjs` (salt 12).
  - Creates the `User` MongoDB document with defaults.
  - Generates JWT pairs via `jose`:
    - `accessToken` (15m expiry, `httpOnly`, `sameSite: strict`).
    - `refreshToken` (7d expiry, bcrypt-hashed into `user.refreshTokenHash`).
  - Next.js edge proxy (`proxy.ts`) grants instantaneous access to protected `/dashboard/*` routes.
- **Verification Checkpoint**:
  - Submitting identical email flags a clean `400` error: *"An account with this email already exists"*.
  - Successful registration smoothly redirects to `/dashboard`.

---

### Phase 1: Real-Time Telemetry Dashboard (Command Center)
- **Route**: `/dashboard`
- **User Perspective**:
  1. The candidate lands on a clean, distraction-free monochrome command center.
  2. **Top Telemetry Strip**:
     - **Target Role Readiness**: Displays a weighted composite score (e.g., `0%` for brand new accounts, progressing to `80%+` as resumes and interviews are completed).
     - **ATS Semantic Match**: Displays vector similarity percentage from TelosDelta.
     - **Active Gaps to Close**: Displays total critical skills requiring reinforcement.
     - **Mock Interview Performance**: Displays the running average STAR rubric score (e.g., `8.2/10` or `"No Sessions"`).
  3. **Active Sprint Progression Widget**:
     - Shows the current week's milestone (e.g., *"Week 1: High-Throughput Stream Processing with Kafka & Rust"*).
     - Features tangible deliverables, estimated hours, and a direct button: **"View 4-Week Progression"** -> navigates to `/dashboard/delta`.
  4. **Quick Launchers**:
     - Direct cards for **TelosCraft**, **TelosDelta**, and **TelosSim**.
- **Verification Checkpoint**:
  - Empty state displays inviting callouts without throwing errors.
  - Data updates dynamically as new interviews or roadmaps are saved.

---

### Phase 2: TelosCraft — Application & Resume Engineering
- **Route**: `/dashboard/craft`
- **User Perspective**:
  1. **Resume Ingestion**:
     - The user drags and drops a PDF resume into the upload zone or selects a local file.
     - Within seconds, TelosCraft extracts the document's raw text using `pdf-parse`, cleans noisy artifacts, and invokes Gemini to parse sections into structured JSON (skills, experience, education, projects).
     - The structured preview renders in an editable, high-density format.
  2. **Google XYZ Bullet Refiner**:
     - The user clicks on any bullet point or opens the refiner modal.
     - Example input: *"I worked on database optimization and wrote REST APIs."*
     - The AI generates 3 calibrated variants adhering strictly to Google's XYZ formula:
       - *"Accomplished [X] as measured by [Y] by doing [Z]"*.
       - Example: *"Reduced 99th percentile query latency by 45% (from 240ms to 132ms) by implementing PostgreSQL read replicas and Redis sliding-window caching."*
     - One-click copy or direct injection into the active resume.
  3. **Tailored Cover Letter Generator**:
     - The candidate inputs the target **Company Name** (e.g., `Stripe`) and pastes the **Job Description**.
     - Clicks **"Generate Tailored Cover Letter"**.
     - Gemini analyzes the candidate's structured resume against the company's stack, producing a crisp, non-generic 3-paragraph executive cover letter:
       - *Paragraph 1*: High-impact hook and matching architectural achievements.
       - *Paragraph 2*: Direct tech stack alignment and system design synergy.
       - *Paragraph 3*: Forward-looking contribution thesis and interview request.
- **Verification Checkpoint**:
  - Non-PDF uploads reject cleanly with friendly error messaging.
  - Generated cover letter saves automatically to MongoDB with timestamp.

---

### Phase 3: TelosDelta — Semantic Gap Analysis & Learning Roadmap
- **Route**: `/dashboard/delta`
- **User Perspective**:
  1. **Vector Alignment Run**:
     - Candidate enters their desired role and pastes the target job description.
     - Clicks **"Analyze Alignment & Generate Roadmap"**.
  2. **True ATS Scoring**:
     - Gemini `text-embedding-004` computes 768-dimensional embeddings for both the resume and the job description.
     - Calculates mathematical cosine similarity combined with keyword frequency ratio to display the **Semantic ATS Match Gauge** (e.g., `82% Strong Match`).
  3. **Competency Gap Stratification**:
     - Skills are split into:
       - **Matched Competencies** (e.g., `TypeScript`, `Next.js`, `Docker`).
       - **Missing Competencies** stratified by priority:
         - **Critical (Tier 1)**: Must-have system requirements.
         - **High Priority (Tier 2)**: Core domain expectations.
         - **Differentiator (Tier 3)**: Staff/Lead-level advantages (e.g., `eBPF`, `Distributed Consensus`).
     - Each missing skill includes:
       - *Why Crucial*: Real-world architectural justification.
       - *Mini-Project*: Actionable weekend build to prove competence.
       - *Interview Pitch*: Scripted STAR answer proving conceptual mastery.
  4. **4-Week Milestone Roadmap**:
     - Renders a responsive timeline from Week 1 through Week 4.
     - Outlines weekly focus, required project artifact, and estimated hours.
- **Verification Checkpoint**:
  - Completed analysis updates the user's `Roadmap` document in MongoDB.
  - The active sprint widget on `/dashboard` immediately reflects Week 1's goal.

---

### Phase 4: TelosSim — Adaptive AI Mock Interview Studio
- **Route**: `/dashboard/sim` -> `/dashboard/sim/[id]`
- **User Perspective**:
  1. **Launchpad Configuration**:
     - Candidate selects target role (e.g., `Principal Distributed Systems Engineer`) and seniority (`Senior` / `Staff`).
     - Clicks **"Start Interview"**.
     - An active interview document is seeded in MongoDB with status `active`.
  2. **Interview Studio Interface**:
     - Distraction-free full-screen dark studio (`bg-zinc-950`).
     - **Header**: Live session timer (`04:32`), Turn counter (`Turn 2 of 6`), Role badge, and **"Conclude Interview"** button.
     - **Waveform Visualizer**: 6-bar vertical equalizer oscillating organically during speech recognition (listening) and speech synthesis (speaking).
  3. **Conversational Turn Loop**:
     - **Interviewer Turn**: AI speaks the initial technical question via natural browser speech synthesis (`rate: 1.05`, `pitch: 1.0`).
     - **Candidate Turn**:
       - Candidate taps Spacebar or clicks the microphone button.
       - Speech-to-text streams words live into the editable transcript input.
       - Candidate can review, edit, and press Enter or click **"Submit Answer"**.
     - **Adaptive Probing**:
       - If the candidate gives a shallow answer (*"I used Redis to cache data"*), the AI immediately follows up: *"Which eviction strategy did you configure, and how did you prevent cache stampedes under high write volume?"*
       - Streaming response renders token-by-token with SSE.
       - Candidate can interrupt AI speech at any time by speaking or tapping microphone.
  4. **Conclude Interview**:
     - Candidate clicks **"Conclude Interview"**.
     - Session status transitions to `completed` in MongoDB and automatically redirects to `/dashboard/sim/[id]/report`.
- **Verification Checkpoint**:
  - In-memory rate limiter prevents API quota exhaustion (max 10 requests/minute).
  - Voice fallback gracefully supports text-only input if microphone permissions are denied.

---

### Phase 5: Telemetry Evaluation & Bar Raiser Report
- **Route**: `/dashboard/sim/[id]/report`
- **User Perspective**:
  1. **Staff Bar Raiser Evaluation**:
     - While loading, a spinner displays: *"Staff Bar Raiser Evaluating Transcript..."*.
     - Gemini evaluates the full turn transcript against the STAR framework.
  2. **Header Metrics**:
     - Displays overall **Candidate Readiness Score** (e.g., `84/100`) in Geist Mono.
     - **"Retake Interview"** button to start a fresh simulation.
  3. **Executive Summary & Radar Chart (Left 40%)**:
     - **STAR Radar Chart**: Interactive 4-axis radar chart showing normalized 0–10 scores for:
       - *Situation*: Context, scale, and problem constraints.
       - *Task*: Ownership and technical responsibility.
       - *Action*: Concrete implementation, architectural decisions, trade-offs.
       - *Result*: Measurable metrics, throughput, latency, impact.
     - **Executive Overview**: 2-paragraph summary synthesizing candidate readiness.
     - **Strengths & Growth Areas**: Top 3 observed competencies and top 3 areas for improvement.
  4. **Annotated Transcript (Right 60%)**:
     - Full conversational transcript between Candidate and AI.
     - Every candidate answer features:
       - **Impact Tag**:
         - `Strong Response` (emerald badge) for answers with clear metrics and latency numbers.
         - `Needs Work` (amber badge) for answers lacking metrics or failure mode handling.
         - `Neutral` (muted badge) for brief clarifications.
       - **Staff Bar Raiser Feedback Card**: Inline critique explaining why the score was assigned and how to elevate the response.
- **Verification Checkpoint**:
  - Visiting the report URL again returns cached evaluation immediately without re-calling Gemini.
  - Return to `/dashboard`: Mock Interview Performance now reflects the updated STAR average.

---

## 3. Production Hardening & Resilience Safeguards

| Component | Mechanism | Protection |
| :--- | :--- | :--- |
| **Rate Limiter** (`rate-limit.ts`) | In-memory sliding window (10 req/min per IP/userId) | Prevents Gemini API quota burn and brute-force abuse |
| **Error Boundary** (`error.tsx`) | Client-side error boundary with diagnostic trace | Prevents application crashes, provides instant "Try Again" retry |
| **Auth Proxy** (`proxy.ts`) | Edge JWT verification with dual-token refresh loop | Guarantees unauthenticated users cannot access dashboard telemetry |
| **Type Safety** | Strict TypeScript (`noImplicitAny`, zero `any` types) | Eliminates runtime undefined property errors |

---

## 4. Verification Checklist For Candidate Testing

You can verify the entire workflow end-to-end using these steps:

1. [ ] **Register a new account** at `/register` and verify immediate redirection to `/dashboard`.
2. [ ] **Verify dashboard empty state**: Metrics show initial defaults (0% readiness, "No Sessions").
3. [ ] **Navigate to TelosCraft** (`/dashboard/craft`):
   - Upload a sample PDF resume.
   - Verify parsed skills and experience populate the review container.
   - Test the Google XYZ refiner with a short bullet point.
   - Generate a 3-paragraph cover letter and verify content formatting.
4. [ ] **Navigate to TelosDelta** (`/dashboard/delta`):
   - Paste a real job description for your target role.
   - Run analysis and verify the True ATS Match Gauge renders.
   - Verify missing skills are stratified into Critical, High, and Differentiator.
   - Verify the 4-week learning roadmap timeline appears.
5. [ ] **Return to `/dashboard`**:
   - Verify ATS score and Active Gaps are now populated.
   - Verify the Active Sprint widget shows Week 1's goal with direct link.
6. [ ] **Navigate to TelosSim** (`/dashboard/sim`):
   - Start an interview for your target role.
   - Answer the opening question using voice or text.
   - Provide a brief answer to verify the AI's probing follow-up behavior.
   - Conclude the interview.
7. [ ] **Review Evaluation Report** (`/dashboard/sim/[id]/report`):
   - Verify the Radar Chart displays all 4 STAR axes (Situation, Task, Action, Result).
   - Verify candidate turns display inline tags (`Strong Response` or `Needs Work`).
   - Click "Dashboard" and verify the Mock Interview STAR average is updated.

---

## 5. Potential Feature Extensions & Suggestions For Review

Here are recommended suggestions for discussion to further improve the user experience:

1. **PDF Export of STAR Report**: Allow candidates to download a PDF report of their interview evaluation to share with career coaches or mentors.
2. **Audio Playback for AI Turns**: Allow re-playing the AI interviewer's audio for any specific turn in the post-interview annotated transcript.
3. **Multi-Sprint Progression Tracking**: Add an interactive toggle or checkbox on `/dashboard/delta` allowing candidates to mark roadmap milestones as completed to increment their composite readiness score.
4. **Custom Interview Scenario Configurator**: Enable candidates to select specific interview types (System Design, Behavioral Leadership, Coding Architecture, Live Debugging).

