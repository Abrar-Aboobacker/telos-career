"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiClient } from "@/shared/lib/api-client";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Loader2, ArrowRight } from "lucide-react";

export function RegisterContainer() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const res = await apiClient("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({
        name,
        email,
        password,
        targetRole: targetRole.trim() || undefined,
      }),
      skipAuthRefresh: true,
    });

    setLoading(false);

    if (res.error) {
      setError(res.error);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-950 p-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <Link href="/" className="inline-block">
            <span className="text-xl font-bold tracking-tight text-zinc-100">
              Telos<span className="text-zinc-500">Career</span>
            </span>
          </Link>
          <p className="mt-1 text-xs text-zinc-500 tracking-wide uppercase">
            AI-Native Career Readiness
          </p>
        </div>

        <Card className="bg-zinc-900/60 border border-zinc-800 backdrop-blur-md relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-zinc-400/20 to-transparent" />
          <CardHeader className="space-y-1 pb-4">
            <CardTitle className="text-lg font-semibold tracking-tight text-zinc-100">
              Create an account
            </CardTitle>
            <CardDescription className="text-xs text-zinc-400">
              Start your career engineering journey
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {error && (
                <div className="p-2.5 rounded text-xs bg-rose-500/10 border border-rose-500/20 text-rose-400">
                  {error}
                </div>
              )}
              <div className="space-y-1">
                <label className="text-xs font-medium text-zinc-300">Full Name</label>
                <Input
                  type="text"
                  placeholder="Abrar Aboobacker"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="bg-zinc-950/60 border-zinc-800 text-zinc-100 placeholder:text-zinc-600 focus-visible:ring-zinc-700 text-sm h-9"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-zinc-300">Email Address</label>
                <Input
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="bg-zinc-950/60 border-zinc-800 text-zinc-100 placeholder:text-zinc-600 focus-visible:ring-zinc-700 text-sm h-9"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-zinc-300">Target Career Role</label>
                <Input
                  type="text"
                  placeholder="e.g. Full Stack AI Engineer"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="bg-zinc-950/60 border-zinc-800 text-zinc-100 placeholder:text-zinc-600 focus-visible:ring-zinc-700 text-sm h-9"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-zinc-300">Password</label>
                <Input
                  type="password"
                  placeholder="Min. 8 chars with 1 number"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="bg-zinc-950/60 border-zinc-800 text-zinc-100 placeholder:text-zinc-600 focus-visible:ring-zinc-700 text-sm h-9"
                />
              </div>
              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-zinc-100 hover:bg-zinc-200 text-zinc-950 font-medium h-9 text-xs transition-colors mt-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" />
                    Creating account...
                  </>
                ) : (
                  <>
                    Create Account
                    <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                  </>
                )}
              </Button>
            </form>
          </CardContent>
          <CardFooter className="pt-0 border-t border-zinc-800/60 flex justify-center py-3">
            <p className="text-xs text-zinc-400">
              Already have an account?{" "}
              <Link href="/login" className="text-zinc-100 hover:underline font-medium">
                Sign in
              </Link>
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
