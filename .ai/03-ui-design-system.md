# UI/UX Competitive Reference & Design System

Every generated UI component must strictly follow the competitive product patterns documented below. No generic Bootstrap cards or purple AI gradients.

---

## 🎨 Global Design Tokens & Aesthetic (Linear + Raycast + Vercel)
- **Palette**: Strict Monochrome Zinc (`bg-background`, `bg-card`, `border-border`, `text-foreground`, `text-muted-foreground`).
- **Borders**: Crisp `1px solid border-border`. Subtle top-gradient border glow on active cards.
- **Typography**: Geist Sans for interface copy. **Geist Mono (`font-mono`)** mandatory for all metrics, percentages, ATS scores, token counts, and dates.
- **Keyboard-First**: Keyboard shortcuts indicated with `<kbd>` pills (e.g. `D` for theme toggle, `Cmd+K` for command actions).
- **Theme Support**: 100% compliant with both Dark and Light mode via CSS variables (`bg-card`, `bg-muted`, `border-border`).

---

## 🏛️ Module-Specific Competitive UI/UX References

### 1. Overall Dashboard & Layout Shell
**References**: [Linear](https://linear.app), [Raycast](https://raycast.com), [Vercel Dashboard](https://vercel.com/dashboard), [Read.cv](https://read.cv)
- **Sidebar**: Ultra-compact 64px icon bar or 240px minimalist sidebar with crisp 1px right border (`border-border`), subtle status pills, and bottom account card.
- **Bento Grid**: Top telemetry strip of 4 monospace metric cards followed by 3 high-craft feature launcher cards with micro-hover border shifts (`hover:border-foreground/30`).
- **Telemetry Strip**: Displays Target Role, ATS Vector Match %, Differentiator Gaps, and STAR Rubric average score.

### 2. TelosCraft — ATS Resume & Cover Letter Studio
**References**: [Reactive Resume (rxresu.me)](https://rxresu.me), [Teal](https://tealhq.com), [Rezi](https://rezi.ai)
- **Split-Screen Studio Architecture**:
  - **Left Pane (40%)**: Structured, collapsible form accordion sections (Contact, Experience, Skills, Education).
  - **Right Pane (60%)**: Interactive A4 live PDF canvas preview with zoom controls and 1-click ATS-parsable PDF download.
- **AI Bullet Point Quantifier**:
  - Clicking any weak bullet point opens a compact inline popover offering **3 quantified AI suggestions** (Action Verb + Metric + Outcome) with a single "Apply" button.

### 3. TelosDelta — Skill Gap & Roadmap Intelligence Engine
**References**: [Jobscan](https://jobscan.co), [Roadmap.sh](https://roadmap.sh)
- **Radial ATS Match Gauge**: Circular progress gauge (0–100%) showing vector cosine similarity match.
- **Side-by-Side Keyword Match Matrix**:
  - Table contrasting "Keywords in Your Resume" vs. "Keywords in Target Job Description".
  - Color-coded badges: Green for present, Amber for differentiator gap, Rose for missing baseline.
- **Node-Based Learning Path (Vertical Stepper)**:
  - Interactive sprint timeline (Week 1, Week 2, etc.).
  - Clicking any skill node opens a Shadcn **Sheet (Slide-Over Drawer)** with the mini-project specifications, architecture prompt, and verbatim interview talking points.

### 4. TelosSim — Adaptive Voice/Text Mock Interview Studio
**References**: [Google Interview Warmup](https://grow.google/certificates/interview-warmup), [Yoodli](https://yoodli.ai), [Poised](https://poised.com)
- **Interview Stage (Distraction-Free)**:
  - Focused, calm typography displaying the current technical question at the top.
  - Animated audio waveform visualizer at the bottom responding to microphone input.
  - Clear push-to-talk / speech synthesis toggle.
- **Post-Interview Analytics Dashboard**:
  - Full transcript playback with inline annotations: Emerald highlight for high-signal STAR answers, Amber for vague or unquantified answers.
  - **STAR Radar Chart / Breakdown Bar**: Situation, Task, Action, Result scores (0–10).
  - Feedback summary with verbatim follow-up interview recommendations.

---

## 🚫 Explicitly Banned
- ❌ Generic purple/blue AI gradient blobs.
- ❌ Floating robot mascot icons.
- ❌ Standard form-only resume uploaders without live split-pane preview.
- ❌ Simple chatbot scrolling windows for mock interviews.
- ❌ Hardcoded colors (always use `border-border`, `bg-card`, `text-foreground`).
