import {
  ArrowRight,
  Compass,
  FileText,
  Layers,
  Mic,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import Link from "next/link";

import { ThemeToggle } from "@/shared/components/theme-toggle";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground transition-colors">
      {/* Top Navbar */}
      <header className="h-14 border-b border-border px-6 flex items-center justify-between bg-background/80 backdrop-blur sticky top-0 z-50">
        <Link href="/" className="flex items-center gap-2">
          <div className="h-6 w-6 rounded bg-primary flex items-center justify-center text-primary-foreground">
            <Layers className="h-3.5 w-3.5" />
          </div>
          <span className="text-sm font-semibold tracking-tight text-foreground">
            Telos<span className="text-muted-foreground">Career</span>
          </span>
        </Link>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link
            href="/login"
            className="text-xs font-medium text-muted-foreground hover:text-foreground transition-colors px-2 py-1"
          >
            Sign In
          </Link>
          <Link
            href="/register"
            className="text-xs font-medium px-3 py-1.5 rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors shadow-xs"
          >
            Get Started
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-16 flex flex-col items-center text-center space-y-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-muted border border-border text-[11px] font-mono text-muted-foreground">
          <Sparkles className="h-3 w-3 text-emerald-500" />
          <span>AI-Native Career Engineering Platform</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-foreground max-w-2xl leading-tight">
          Precision telemetry for high-stakes technical careers.
        </h1>

        <p className="text-sm sm:text-base text-muted-foreground max-w-xl leading-relaxed">
          Vector gap analysis against target embeddings, deterministic ATS single-column
          resume synthesis, and real-time adaptive interview simulations.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/register"
            className="inline-flex items-center gap-2 h-9 px-4 rounded-md bg-primary text-primary-foreground hover:bg-primary/90 text-xs font-medium transition-colors shadow-xs"
          >
            Start Career Track
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 h-9 px-4 rounded-md bg-card border border-border text-foreground hover:bg-muted text-xs font-medium transition-colors"
          >
            Open Dashboard
          </Link>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full pt-10 text-left">
          <div className="p-5 rounded-lg bg-card border border-border space-y-2.5 shadow-xs">
            <div className="h-7 w-7 rounded bg-muted flex items-center justify-center text-foreground">
              <Compass className="h-4 w-4" />
            </div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-foreground font-mono">
              Skill Gap & Roadmap
            </h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Compare your current profile against any target job description, pinpoint missing skills, and follow a 4-week learning roadmap.
            </p>
          </div>

          <div className="p-5 rounded-lg bg-card border border-border space-y-2.5 shadow-xs">
            <div className="h-7 w-7 rounded bg-muted flex items-center justify-center text-foreground">
              <FileText className="h-4 w-4" />
            </div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-foreground font-mono">
              Resume & Cover Letter Studio
            </h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Build an ATS-ready single-column resume, quantify bullet achievements with Google&apos;s XYZ formula, and generate tailored cover letters.
            </p>
          </div>

          <div className="p-5 rounded-lg bg-card border border-border space-y-2.5 shadow-xs">
            <div className="h-7 w-7 rounded bg-muted flex items-center justify-center text-foreground">
              <Mic className="h-4 w-4" />
            </div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-foreground font-mono">
              AI Mock Interview
            </h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Practice real-time technical interviews with interactive voice, answer adaptive follow-up probes, and get STAR rubric scoring.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="h-14 border-t border-border px-6 flex items-center justify-between text-[11px] text-muted-foreground font-mono">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
          <span>Strict Monochrome Zinc &bull; Light & Dark Ready</span>
        </div>
        <span>TelosCareer &copy; 2026</span>
      </footer>
    </div>
  );
}
