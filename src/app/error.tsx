"use client";

import { useEffect } from "react";
import { AlertTriangle, ArrowLeft, RotateCcw } from "lucide-react";
import Link from "next/link";

interface ErrorBoundaryProps {
  error: Error & { digest?: string };
  reset: () => void;
  retry?: () => void;
}

export default function ErrorBoundary({ error, reset, retry }: ErrorBoundaryProps) {
  useEffect(() => {
    console.error("Unhandled Application Error:", error);
  }, [error]);

  const handleRetry = () => {
    if (typeof retry === "function") {
      retry();
    } else {
      reset();
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-zinc-950 px-4 py-12 text-zinc-100">
      <div className="w-full max-w-md rounded-xl border border-zinc-800/80 bg-zinc-900/60 p-6 sm:p-8 backdrop-blur-md shadow-2xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-red-500/20 bg-red-500/10 text-red-400">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-semibold tracking-tight text-zinc-100">
              System Anomaly Detected
            </h1>
            <p className="text-xs text-zinc-400">
              Unexpected execution halt in application layer
            </p>
          </div>
        </div>

        <div className="mb-6 rounded-lg border border-zinc-800 bg-zinc-950/80 p-3 font-mono text-xs text-zinc-400">
          <div className="flex items-center justify-between text-[11px] text-zinc-500 mb-1 pb-1 border-b border-zinc-800/60">
            <span>DIAGNOSTIC TRACE</span>
            {error.digest && <span>DIGEST: {error.digest.slice(0, 8)}</span>}
          </div>
          <p className="break-words line-clamp-3 text-zinc-300">
            {error.message || "An unexpected runtime exception was intercepted."}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-2.5">
          <button
            type="button"
            onClick={handleRetry}
            className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-zinc-100 px-4 py-2.5 text-xs font-semibold text-zinc-950 hover:bg-zinc-200 transition-colors focus:outline-none focus:ring-2 focus:ring-zinc-400 focus:ring-offset-2 focus:ring-offset-zinc-950"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Try Again
          </button>

          <Link
            href="/dashboard"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3.5 py-2.5 text-xs font-medium text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
