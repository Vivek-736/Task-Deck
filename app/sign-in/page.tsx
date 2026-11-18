"use client";

import Link from "next/link";
import React, { useState, useEffect, Suspense } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  signInWithEmail,
  signUpWithEmail,
  getSocialLoginUrl,
  getSession,
} from "@/lib/cloudhike-auth";
import {
  ArrowRight,
  Loader2,
  AlertCircle,
  Eye,
  EyeOff,
  CheckCircle2,
  Shield,
} from "lucide-react";

function SignInContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [socialLoading, setSocialLoading] = useState<"google" | "github" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // If user is already authenticated, redirect to /dashboard immediately
  useEffect(() => {
    // If completing an OAuth redirect (#token=...), let the OAuth handler below process it
    if (typeof window !== "undefined" && window.location.hash.includes("token=")) {
      setCheckingAuth(false);
      return;
    }

    const checkExistingAuth = async () => {
      try {
        const localToken = typeof window !== "undefined" ? localStorage.getItem("taskdeck_token") : null;
        if (localToken) {
          router.replace("/dashboard");
          return;
        }

        const res = await fetch("/api/auth/session");
        const data = await res.json();
        if (data.authenticated && data.user) {
          router.replace("/dashboard");
          return;
        }
      } catch (err) {
        console.error("Auth verification failed:", err);
      } finally {
        setCheckingAuth(false);
      }
    };

    checkExistingAuth();
  }, [router]);

  // Handle URL mode query or pathname if navigated to /sign-up
  useEffect(() => {
    if (
      searchParams.get("mode") === "signup" ||
      (typeof window !== "undefined" && window.location.pathname.includes("sign-up"))
    ) {
      setMode("signup");
    }
  }, [searchParams]);

  // Handle OAuth callback tokens from URL hash (#token=...)
  useEffect(() => {
    if (typeof window === "undefined") return;

    const hash = window.location.hash.slice(1);
    if (!hash) return;

    const params = new URLSearchParams(hash);
    const token = params.get("token");
    const oauthError = params.get("error");

    if (oauthError) {
      setError(`OAuth authentication error: ${oauthError}`);
      window.history.replaceState(null, "", window.location.pathname);
      return;
    }

    if (token) {
      setLoading(true);
      window.history.replaceState(null, "", window.location.pathname);

      // Process OAuth Token & Sync with Database
      (async () => {
        try {
          const session = await getSession(token);
          if (!session?.user) {
            throw new Error("Unable to retrieve user session from provider");
          }

          // Detect provider from session if available
          const provider = session.user.email?.includes("gmail") ? "google" : "github";

          // Save / Sync user information in PostgreSQL database
          const syncRes = await fetch("/api/auth/sync-user", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              id: session.user.id,
              name: session.user.name || null,
              email: session.user.email,
              image: session.user.image || null,
              provider,
              token,
            }),
          });

          if (!syncRes.ok) {
            const errData = await syncRes.json();
            throw new Error(errData.error || "Failed to sync user to database");
          }

          localStorage.setItem("taskdeck_token", token);
          setSuccessMsg("Signed in successfully! Redirecting to dashboard...");
          setTimeout(() => {
            router.push("/dashboard");
          }, 800);
        } catch (err: any) {
          console.error("OAuth Callback Error:", err);
          setError(err.message || "Failed to complete social login");
          setLoading(false);
        }
      })();
    }
  }, [router]);

  // Handle Email & Password Form Submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      if (mode === "signup") {
        if (!name.trim()) {
          throw new Error("Please enter your full name");
        }
        if (password.length < 8) {
          throw new Error("Password must be at least 8 characters");
        }

        // 1. CloudHike Auth Sign-Up
        const res = await signUpWithEmail(name, email, password);

        // 2. Save user to PostgreSQL database
        await fetch("/api/auth/sync-user", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: res.user.id,
            name: res.user.name || name,
            email: res.user.email,
            provider: "email",
            token: res.token,
          }),
        });

        localStorage.setItem("taskdeck_token", res.token);
        setSuccessMsg("Account created! Redirecting to dashboard...");
        setTimeout(() => router.push("/dashboard"), 800);
      } else {
        // 1. CloudHike Auth Sign-In
        const res = await signInWithEmail(email, password);

        // 2. Sync / update user in PostgreSQL database
        await fetch("/api/auth/sync-user", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: res.user.id,
            name: res.user.name || null,
            email: res.user.email,
            provider: "email",
            token: res.token,
          }),
        });

        localStorage.setItem("taskdeck_token", res.token);
        setSuccessMsg("Welcome back! Redirecting to dashboard...");
        setTimeout(() => router.push("/dashboard"), 800);
      }
    } catch (err: any) {
      setError(err.message || "Authentication failed");
      setLoading(false);
    }
  };

  // Trigger Google / GitHub Social Sign-in
  const handleSocialLogin = (provider: "google" | "github") => {
    setError(null);
    setSocialLoading(provider);
    const returnUrl = `${window.location.origin}/sign-in`;
    window.location.href = getSocialLoginUrl(provider, returnUrl);
  };

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen w-full max-w-full flex-col items-center justify-center overflow-x-hidden overflow-y-auto bg-background px-4 py-16 transition-colors sm:px-6 lg:px-8">
      {/* Background ambient accents */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-32 -left-32 h-80 w-80 rounded-full bg-blue-500/10 blur-3xl dark:bg-blue-600/15" />
        <div className="absolute -bottom-32 -right-32 h-80 w-80 rounded-full bg-indigo-500/10 blur-3xl dark:bg-indigo-600/15" />
      </div>

      {/* Header controls (Back link & Theme Toggle) */}
      <header className="absolute inset-x-0 top-0 flex w-full items-center justify-between px-4 py-4 sm:px-6 sm:py-6">
        <Link
          href="/"
          className="flex items-center gap-2 text-xs sm:text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          ← Back to TaskDeck
        </Link>
        <ThemeToggle />
      </header>

      <div className="relative w-full max-w-md my-auto">
        {/* Brand Logo & Title */}
        <div className="mb-6 text-center">
          <Link href="/" className="inline-flex items-center gap-2.5 group">
            <div className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl bg-blue-600/10 p-1 shadow-xs transition-transform group-hover:scale-105">
              <Image
                src="/favicon.svg"
                alt="TaskDeck Logo"
                width={40}
                height={40}
                className="h-full w-full object-contain"
                priority
              />
            </div>
            <span className="text-2xl font-bold tracking-tight text-foreground">
              TaskDeck
            </span>
          </Link>
        </div>

        {/* Auth Card */}
        <div className="rounded-2xl border border-border bg-card p-6 shadow-xl shadow-blue-500/5 sm:p-8">
          {/* Mode Switcher Tabs */}
          <div className="mb-6 flex rounded-xl border border-border bg-muted/50 p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setMode("signin");
                setError(null);
                setSuccessMsg(null);
              }}
              className={`w-1/2 rounded-lg py-2 transition-all ${
                mode === "signin"
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setError(null);
                setSuccessMsg(null);
              }}
              className={`w-1/2 rounded-lg py-2 transition-all ${
                mode === "signup"
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Sign Up
            </button>
          </div>

          {/* Error Banner */}
          {error && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 p-3.5 text-xs text-destructive">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Success Banner */}
          {successMsg && (
            <div className="mb-5 flex items-center gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* 1-Click Social Sign-in Options */}
          <div className="space-y-3">
            {/* Google Login Button */}
            <button
              type="button"
              disabled={loading || !!socialLoading}
              onClick={() => handleSocialLogin("google")}
              className="flex w-full cursor-pointer items-center justify-center gap-3 rounded-xl border border-border bg-background px-4 py-2.5 text-xs sm:text-sm font-semibold text-foreground shadow-2xs transition-all hover:bg-muted active:scale-[0.99] disabled:opacity-50"
            >
              {socialLoading === "google" ? (
                <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
              ) : (
                <svg className="h-4 w-4" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
              )}
              <span>Continue with Google</span>
            </button>

            {/* GitHub Login Button */}
            <button
              type="button"
              disabled={loading || !!socialLoading}
              onClick={() => handleSocialLogin("github")}
              className="flex w-full cursor-pointer items-center justify-center gap-3 rounded-xl border border-border bg-background px-4 py-2.5 text-xs sm:text-sm font-semibold text-foreground shadow-2xs transition-all hover:bg-muted active:scale-[0.99] disabled:opacity-50"
            >
              {socialLoading === "github" ? (
                <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
              ) : (
                <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                  />
                </svg>
              )}
              <span>Continue with GitHub</span>
            </button>
          </div>

          {/* Divider */}
          <div className="relative my-6 text-center text-xs text-muted-foreground">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <span className="relative bg-card px-3">or continue with email</span>
          </div>

          {/* Email / Password Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "signup" && (
              <div>
                <label className="block text-xs font-semibold text-foreground">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2 text-xs sm:text-sm text-foreground shadow-2xs outline-none transition-all placeholder:text-muted-foreground focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-foreground">
                Email address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex@example.com"
                className="mt-1.5 w-full rounded-xl border border-border bg-background px-3.5 py-2 text-xs sm:text-sm text-foreground shadow-2xs outline-none transition-all placeholder:text-muted-foreground focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-foreground">
                  Password
                </label>
                {mode === "signin" && (
                  <span className="text-[11px] text-muted-foreground hover:text-blue-600 cursor-pointer">
                    Forgot password?
                  </span>
                )}
              </div>
              <div className="relative mt-1.5">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === "signup" ? "Min. 8 characters" : "••••••••"}
                  className="w-full rounded-xl border border-border bg-background px-3.5 py-2 pr-10 text-xs sm:text-sm text-foreground shadow-2xs outline-none transition-all placeholder:text-muted-foreground focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || !!socialLoading}
              className="mt-2 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-linear-to-r from-blue-600 to-indigo-600 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-md shadow-blue-500/25 transition-all hover:from-blue-700 hover:to-indigo-700 hover:shadow-lg hover:shadow-blue-500/30 active:scale-[0.99] disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <span>{mode === "signin" ? "Sign In to TaskDeck" : "Create Account"}</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Footer note */}
          <p className="mt-6 text-center text-xs text-muted-foreground">
            {mode === "signin" ? (
              <>
                Don&apos;t have an account?{" "}
                <button
                  onClick={() => {
                    setMode("signup");
                    setError(null);
                  }}
                  className="font-bold text-blue-600 hover:underline dark:text-blue-400"
                >
                  Sign up free
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button
                  onClick={() => {
                    setMode("signin");
                    setError(null);
                  }}
                  className="font-bold text-blue-600 hover:underline dark:text-blue-400"
                >
                  Sign in
                </button>
              </>
            )}
          </p>
        </div>

        {/* Security badge */}
        <div className="mt-6 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
          <Shield className="h-3.5 w-3.5 text-emerald-600" />
          <span>Secured with CloudHike Auth &amp; PostgreSQL</span>
        </div>
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        </div>
      }
    >
      <SignInContent />
    </Suspense>
  );
}