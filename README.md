# TelosCareer 🎯

> **Intelligent Competency Mapping, Semantic ATS Matching & Adaptive Career Simulation Platform**

TelosCareer is a full-stack, AI-native career engineering platform designed to bridge the gap between candidate qualifications and modern software industry expectations. Built on top of a unified Next.js (App Router) and MongoDB Atlas architecture, TelosCareer moves beyond superficial chat prompts by incorporating vector embeddings for semantic ATS job matching, structured JSON schema enforcement, and multi-turn conversational state machines with real-time audio analysis.

---

## ⚡ Core Modules

### 1. 🔍 TelosDelta Engine (Flagship Skill Gap & Roadmap)
* **Vector Semantic Matching**: Compares candidate resume text against target Job Descriptions using text embeddings and vector cosine similarity.
* **Competency Stratification**: Intelligently categorizes missing skills into **Table-Stakes Prerequisites** (must-haves) vs. **High-ROI Differentiators** (skills that set candidates apart in interviews).
* **Actionable Roadmaps**: Generates structured weekly learning milestones accompanied by portfolio mini-project prompts and verbatim interview talking points.

### 2. 📄 TelosCraft (Deterministic ATS Document Suite)
* **Bilingual Dual-Engine**: Combines deterministic structural compliance (standard section headers, contact parsing, margin checks) with generative impact refinement.
* **Bullet Point Quantifier**: Transforms passive resume bullets into high-impact, metric-driven statements.
* **Live Split-Pane Studio**: Interactive client-side preview with direct ATS-parsable PDF export.

### 3. 🎙️ TelosSim (Adaptive Voice & Text Mock Interviewer)
* **Dynamic Probing State Machine**: The interviewer detects brief or vague candidate answers and branches into targeted technical follow-up questions.
* **STAR Rubric Evaluation**: Analyzes completed interview transcripts across four distinct evaluation vectors: **Situation**, **Task**, **Action**, and **Result**.
* **Real-Time Voice-to-Voice**: Seamless browser-native speech recognition and synthesis via the Web Speech API.

### 4. 🔐 TelosAuth & Edge Security
* **Stateless JWT Dual-Token Flow**: 15-minute access tokens coupled with 7-day rotated refresh tokens secured in `httpOnly`, `SameSite=Strict` cookies.
* **Edge Route Protection**: Low-latency route guarding via Next.js Edge Middleware powered by `jose`.
* **Zod Contract Validation**: Runtime request parsing and sanitization across all internal route handlers.

---

## 🛠️ Tech Stack & Architecture

| Layer | Technology | Justification |
| :--- | :--- | :--- |
| **Framework** | Next.js (App Router, React 19) | Full-stack serverless architecture, native SSE streaming, zero CORS friction. |
| **Language** | TypeScript (`strict: true`) | Strict end-to-end type sharing across client components, route handlers, and DB schemas. |
| **Styling & UI** | Tailwind CSS + Shadcn UI | Linear-inspired monochrome aesthetic (`zinc-950`), custom CSS variables, zero runtime overhead. |
| **Database** | MongoDB Atlas | Flexible JSON/BSON document store with native Atlas Vector Search support. |
| **AI Models** | Google Gemini 1.5 / 2.0 SDK | Structured JSON output (`response_mime_type: "application/json"`), prompt state machines. |
| **Validation** | Zod | HTTP DTO validation and runtime output schema enforcement. |
| **Security** | `jose` & `bcryptjs` | Edge-runtime-compatible JWT signing, token rotation, and bcrypt password hashing. |

---

## 📁 Project Structure

```text
teloscareer/
├── .ai/                              # Token-optimized context guides
│   ├── 00-context-map.md             # Master context router
│   ├── 01-architecture-rules.md      # 200-line modularity rules
│   ├── 02-db-contracts.md            # Compact schema reference
│   ├── 03-ui-design-system.md        # Linear monochrome tokens
│   └── 04-auth-security.md           # JWT & cookie specifications
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/page.tsx        # Login interface
│   │   │   └── register/page.tsx     # Registration interface
│   │   ├── api/
│   │   │   └── auth/                 # Auth Route Handlers (login, register, refresh, logout)
│   │   ├── dashboard/
│   │   │   ├── layout.tsx            # Protected dashboard layout with sidebar
│   │   │   └── page.tsx              # Main Bento telemetry dashboard
│   │   ├── layout.tsx                # Root layout & providers
│   │   └── page.tsx                  # Public landing page
│   ├── components/
│   │   ├── dashboard/                # Feature-specific launcher cards
│   │   └── ui/                       # Shadcn UI primitives (Button, Card, Input, Sheet)
│   ├── lib/
│   │   ├── auth/                     # Token signing & cookie management via jose
│   │   ├── models/                   # Mongoose schemas (User, Resume, MockInterview, Roadmap)
│   │   ├── validators/               # Zod DTO schemas
│   │   └── db.ts                     # Singleton cached Mongoose connection
│   ├── middleware.ts                 # Edge route protection for /dashboard
│   └── types/                        # Global TypeScript interfaces
├── .env.example
├── tsconfig.json
└── tailwind.config.ts
```

---

## 🚀 Getting Started

Follow this end-to-end setup guide to run TelosCareer locally from scratch:

### 1. Prerequisites

Ensure you have the following installed and set up:
- **Node.js**: v18.18+ or v20+ (`node -v`)
- **npm**: v9+ (`npm -v`)
- **MongoDB Atlas Account**: A free database cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- **Google AI Studio Key**: API key from [Google AI Studio](https://aistudio.google.com/)

---

### 2. Step-by-Step Installation

#### Step A: Clone the Repository

```bash
git clone https://github.com/Abrar-Aboobacker/telos-career.git
cd telos-career
```

#### Step B: Install Dependencies

```bash
# Install core dependencies
npm install mongoose bcryptjs jose zod lucide-react clsx tailwind-merge cookies-next @google/genai

# Install dev dependencies
npm install -D typescript @types/node @types/react @types/react-dom @types/bcryptjs tsx eslint
```

#### Step C: Configure Environment Variables

Create a `.env.local` file in the root directory:

```bash
touch .env.local
```

Paste the following configuration into `.env.local`:

```env
# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development

# MongoDB Atlas Connection String
# (Replace <username>, <password>, and cluster domain with your Atlas credentials)
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/teloscareer?retryWrites=true&w=majority

# JWT Secrets for Token Rotation (Generate secure keys using: openssl rand -base64 32)
JWT_ACCESS_SECRET=your_32_character_minimum_access_secret_key_here
JWT_REFRESH_SECRET=your_32_character_minimum_refresh_secret_key_here

# Google Gemini API Key
GEMINI_API_KEY=your_gemini_api_key_here
```

#### Step D: Seed and Verify the Database

Before running the UI, run the database seed script to test your MongoDB connection and insert test data (User, Resume, MockInterview, Roadmap):

```bash
npx tsx src/scripts/seed.ts
```

> **Expected Output**: Confirms database connectivity, wipes test data, creates `demo@teloscareer.dev`, and logs populated relational references.

#### Step E: Start the Development Server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) in your browser.