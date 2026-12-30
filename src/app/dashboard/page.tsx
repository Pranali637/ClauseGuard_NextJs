
import { auth } from "@/auth";
import ContractsTable from "./contracts/ContractsTable";

import Link from "next/link";
import {
  BrainCircuit,
  CalendarDays,
  ArrowRight,
} from "lucide-react";

export default async function DashboardPage() {
  const session = await auth();

  return (
    <div className="min-h-screen bg-[#080D1B] text-white">
      <div className="max-w-7xl mx-auto px-6 py-12">

        {/* Welcome */}
        <section className="mb-10">
          <p className="text-indigo-400 text-sm font-semibold tracking-wider">
            YOUR WORKSPACE
          </p>

          <h1 className="text-3xl md:text-4xl font-bold mt-3">
            Welcome back, {session?.user?.name || "User"}!
          </h1>

          <p className="text-slate-400 mt-3">
            Choose how you want to manage your contracts with ClauseGuard.
          </p>
        </section>

        {/* Starting Options */}
        <section>
          <h2 className="text-xl font-semibold mb-5">
            How would you like to use ClauseGuard?
          </h2>

          <div className="grid md:grid-cols-2 gap-6">

            {/* AI Review */}
            <Link
              href="/dashboard/contracts/new?mode=AI_REVIEW"
              className="group bg-[#111B31] border border-white/10 rounded-2xl p-7 hover:border-indigo-500/60 transition"
            >
              <div className="bg-indigo-500/10 w-12 h-12 rounded-xl flex items-center justify-center">
                <BrainCircuit
                  className="text-indigo-400"
                  size={26}
                />
              </div>

              <h3 className="text-xl font-semibold mt-5">
                Review & Understand Document
              </h3>

              <p className="text-slate-400 text-sm mt-3 leading-6">
                Upload your contract and use AI to understand
                important clauses, identify potential risks,
                and receive useful recommendations.
              </p>

              <div className="flex items-center gap-2 text-indigo-400 text-sm font-medium mt-6">
                Start AI Review
                <ArrowRight
                  size={17}
                  className="group-hover:translate-x-1 transition"
                />
              </div>
            </Link>

            {/* Track Only */}
            <Link
              href="/dashboard/contracts/new?mode=TRACK_ONLY"
              className="group bg-[#111B31] border border-white/10 rounded-2xl p-7 hover:border-emerald-500/60 transition"
            >
              <div className="bg-emerald-500/10 w-12 h-12 rounded-xl flex items-center justify-center">
                <CalendarDays
                  className="text-emerald-400"
                  size={26}
                />
              </div>

              <h3 className="text-xl font-semibold mt-5">
                Only Track My Contract
              </h3>

              <p className="text-slate-400 text-sm mt-3 leading-6">
                Monitor contract start and end dates, completion
                status, and payment status. Uploading a document
                is optional.
              </p>

              <div className="flex items-center gap-2 text-emerald-400 text-sm font-medium mt-6">
                Start Tracking
                <ArrowRight
                  size={17}
                  className="group-hover:translate-x-1 transition"
                />
              </div>
            </Link>

          </div>
        </section>

        {/* Contracts Table */}
        <section className="mt-14">
          
          <ContractsTable />
        </section>

        {/* Footer */}
        <footer className="mt-12 border-t border-white/10 pt-6">
          <p className="text-xs text-slate-500 text-center leading-6">
            ClauseGuard provides informational contract analysis.
            It does not replace professional legal advice.
          </p>
        </footer>

      </div>
    </div>
  );
}
