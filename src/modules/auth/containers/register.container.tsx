"use client";

import { useState } from "react";
import { ArrowRight,Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { ThemeToggle } from "@/shared/components/theme-toggle";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { apiClient } from "@/shared/lib/api-client";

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

    router.push("/onboarding");
    router.refresh();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 relative transition-colors">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <Link href="/" className="inline-block">
            <span className="text-xl font-bold tracking-tight text-foreground">
              Telos<span className="text-muted-foreground">Career</span>
            </span>
          </Link>
          <p className="mt-1 text-xs text-muted-foreground tracking-wide uppercase">
            AI-Native Career Readiness
          </p>
        </div>

        <Card className="bg-card border border-border backdrop-blur-md relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
          <CardHeader className="space-y-1 pb-4">
            <CardTitle className="text-lg font-semibold tracking-tight text-foreground">
              Create an account
            </CardTitle>
            <CardDescription className="text-xs text-muted-foreground">
              Start your career engineering journey
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {error && (
                <div className="p-2.5 rounded text-xs bg-rose-500/10 border border-rose-500/20 text-rose-500 dark:text-rose-400">
                  {error}
                </div>
              )}
              <div className="space-y-1">
                <label className="text-xs font-medium text-foreground">Full Name</label>
                <Input
                  type="text"
                  placeholder="Abrar Aboobacker"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="bg-background border-border text-foreground placeholder:text-muted-foreground text-sm h-9"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-foreground">Email Address</label>
                <Input
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="bg-background border-border text-foreground placeholder:text-muted-foreground text-sm h-9"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-foreground">Target Career Role</label>
                <Input
                  type="text"
                  placeholder="e.g. Full Stack AI Engineer"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="bg-background border-border text-foreground placeholder:text-muted-foreground text-sm h-9"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-foreground">Password</label>
                <Input
                  type="password"
                  placeholder="Min. 8 chars with 1 number"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="bg-background border-border text-foreground placeholder:text-muted-foreground text-sm h-9"
                />
              </div>
              <Button
                type="submit"
                disabled={loading}
                className="w-full font-medium h-9 text-xs transition-colors mt-2"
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
          <CardFooter className="pt-0 border-t border-border flex justify-center py-3">
            <p className="text-xs text-muted-foreground">
              Already have an account?{" "}
              <Link href="/login" className="text-foreground hover:underline font-medium">
                Sign in
              </Link>
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
