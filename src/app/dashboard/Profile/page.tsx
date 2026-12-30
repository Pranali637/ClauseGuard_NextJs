import { auth } from "@/auth";
import { redirect } from "next/navigation";
import {
  UserRound,
  Mail,
  ShieldCheck,
  ArrowLeft,
} from "lucide-react";
import Link from "next/link";

export default async function ProfilePage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  const name = session.user.name || "User";
  const email = session.user.email || "Email not available";

  return (
    <div className="min-h-screen bg-[#080D1B] text-white">
      <div className="max-w-4xl mx-auto px-6 py-12">

        {/* Back Navigation */}
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-slate-400 hover:text-white transition mb-8"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        {/* Page Heading */}
        <div className="mb-8">
          <p className="text-indigo-400 text-sm font-semibold tracking-wider">
            ACCOUNT SETTINGS
          </p>

          <h1 className="text-3xl font-bold mt-2">
            My Profile
          </h1>

          <p className="text-slate-400 mt-2">
            View your account information.
          </p>
        </div>

        {/* Profile Card */}
        <div className="bg-[#111B31] border border-white/10 rounded-2xl p-8">

          {/* User Icon */}
          <div className="flex items-center gap-5 mb-8">
            <div className="w-16 h-16 rounded-full bg-indigo-600/20 flex items-center justify-center">
              <UserRound size={32} className="text-indigo-400" />
            </div>

            <div>
              <h2 className="text-xl font-semibold">
                {name}
              </h2>

              <p className="text-sm text-slate-400">
                ClauseGuard User
              </p>
            </div>
          </div>

          <div className="border-t border-white/10 pt-6 space-y-6">

            {/* Name */}
            <div>
              <label className="text-sm text-slate-400">
                Full Name
              </label>

              <div className="flex items-center gap-3 mt-2">
                <UserRound size={18} className="text-indigo-400" />

                <p className="text-white font-medium">
                  {name}
                </p>
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="text-sm text-slate-400">
                Email Address
              </label>

              <div className="flex items-center gap-3 mt-2">
                <Mail size={18} className="text-indigo-400" />

                <p className="text-white font-medium break-all">
                  {email}
                </p>
              </div>
            </div>

            {/* Account Status */}
            <div>
              <label className="text-sm text-slate-400">
                Account Status
              </label>

              <div className="flex items-center gap-3 mt-2">
                <ShieldCheck size={18} className="text-emerald-400" />

                <span className="text-emerald-400 font-medium">
                  Signed In
                </span>
              </div>
            </div>

          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-slate-500 mt-8">
          Your account information is protected by ClauseGuard.
        </p>

      </div>
    </div>
  );
}
