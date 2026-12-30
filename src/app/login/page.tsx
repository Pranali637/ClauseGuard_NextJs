
"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ShieldCheck,
  Eye,
  EyeOff,
  Mail,
  Lock,
  ArrowRight,
  FileSearch,
  Sparkles,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const result = await signIn("credentials", {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });

      if (!result || result.error) {
        setError("Invalid email or password.");
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#080D1B] text-white flex items-center justify-center p-5">
      <div className="w-full max-w-6xl grid lg:grid-cols-2 rounded-3xl overflow-hidden border border-white/10 shadow-2xl">

        {/* Left Section */}
        <section className="hidden lg:flex flex-col justify-between bg-gradient-to-br from-indigo-950 via-[#111B3B] to-[#080D1B] p-12">

          <Link href="/" className="flex items-center gap-3">
            <div className="bg-indigo-500 p-2.5 rounded-xl">
              <ShieldCheck size={25} />
            </div>

            <span className="text-2xl font-bold tracking-wide">
              ClauseGuard
            </span>
          </Link>

          <div className="max-w-md">
            <div className="flex items-center gap-2 text-indigo-300 text-sm mb-5">
              <Sparkles size={17} />
              INTELLIGENT CONTRACT ANALYSIS
            </div>

            <h1 className="text-5xl font-bold leading-tight">
              Your contracts.
              <br />
              Your control.
              <br />
              <span className="text-indigo-400">
                Your confidence.
              </span>
            </h1>

            <p className="text-slate-400 mt-6 leading-7">
              Understand complex agreements, identify risky clauses,
              and manage your contracts with AI-powered intelligence.
            </p>

            <div className="mt-10 flex items-center gap-4">
              <div className="bg-white/10 p-3 rounded-xl">
                <FileSearch className="text-indigo-400" />
              </div>

              <div>
                <p className="font-medium">Smarter contract decisions</p>
                <p className="text-sm text-slate-400">
                  Understand every important detail.
                </p>
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-500">
            © 2026 ClauseGuard. All rights reserved.
          </p>
        </section>

        {/* Right Section */}
        <section className="bg-[#0D1427] p-7 sm:p-12 lg:p-16 flex flex-col justify-center">

          <div className="max-w-md w-full mx-auto">

            <div className="lg:hidden flex items-center gap-3 mb-10">
              <ShieldCheck className="text-indigo-400" size={30} />
              <span className="text-2xl font-bold">ClauseGuard</span>
            </div>

            <p className="text-indigo-400 text-sm font-semibold tracking-wider">
              WELCOME BACK
            </p>

            <h2 className="text-3xl font-bold mt-3">
              Sign in to your account
            </h2>

            <p className="text-slate-400 mt-3 text-sm">
              Enter your credentials to access your workspace.
            </p>

            <form onSubmit={handleSubmit} className="mt-9 space-y-6">

              {/* Email */}
              <div>
                <label className="text-sm text-slate-300 block mb-2">
                  Email address
                </label>

                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={19} />

                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                    className="w-full bg-[#151F36] border border-white/10 rounded-xl py-3.5 pl-12 pr-4 outline-none focus:border-indigo-500 transition"
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <div className="flex justify-between mb-2">
                  <label className="text-sm text-slate-300">
                    Password
                  </label>
                </div>

                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={19} />

                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    className="w-full bg-[#151F36] border border-white/10 rounded-xl py-3.5 pl-12 pr-12 outline-none focus:border-indigo-500 transition"
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>

              {/* Error */}
              {error && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl p-3 text-sm">
                  {error}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 disabled:cursor-not-allowed rounded-xl py-3.5 font-semibold flex items-center justify-center gap-2 transition"
              >
                {loading ? "Signing in..." : "Sign in"}

                {!loading && <ArrowRight size={19} />}
              </button>

            </form>

            <p className="text-center text-sm text-slate-400 mt-8">
              Dont have an account?{" "}
              <Link
                href="/register"
                className="text-indigo-400 hover:text-indigo-300 font-semibold"
              >
                Create account
              </Link>
            </p>

            <p className="text-xs text-center text-slate-500 mt-8 leading-5">
              ClauseGuard provides informational contract analysis
              and does not replace professional legal advice.
            </p>

          </div>
        </section>
      </div>
    </main>
  );
}
