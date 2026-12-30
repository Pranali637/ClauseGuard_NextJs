
"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

import {
  ArrowLeft,
  Sparkles,
  ShieldAlert,
  FileText,
  Lightbulb,
  AlertTriangle,
  RefreshCw,
  Loader2,
  CheckCircle2,
} from "lucide-react";

interface Clause {
  title: string;
  category: string;
  originalText: string;
  explanation: string;
  riskLevel: string;
  riskReason: string;
}

interface Risk {
  title: string;
  description: string;
  severity: string;
  recommendation: string;
}

interface MissingClause {
  clause: string;
  importance: string;
  explanation: string;
}

interface Analysis {
  summary: string;
  keyTerms: string[];
  clauses: Clause[];
  risks: Risk[];
  missingClauses: MissingClause[];
  recommendations: string[];
  overallRisk: string;
  model: string;
  createdAt: string;
}

const riskColors: Record<string, string> = {
  LOW: "bg-green-500/10 text-green-400 border-green-500/20",
  MEDIUM: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  HIGH: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  CRITICAL: "bg-red-500/10 text-red-400 border-red-500/20",
};

function RiskBadge({ level }: { level: string }) {
  const normalizedLevel = level?.toUpperCase() || "LOW";

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${
        riskColors[normalizedLevel] || riskColors.LOW
      }`}
    >
      {normalizedLevel}
    </span>
  );
}

export default function ContractAnalysisPage() {
  const params = useParams<{ contractId: string }>();

  const contractId = Array.isArray(params.contractId)
    ? params.contractId[0]
    : params.contractId;

  const [analysis, setAnalysis] = useState<Analysis | null>(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Fetch existing analysis without blocking the page UI
  const fetchAnalysis = useCallback(async () => {
    if (!contractId) {
      setError("Contract ID is missing from the URL.");
      setLoading(false);
      return;
    }

    try {
      setError("");

      const response = await fetch(
        `/api/contracts/${contractId}/analyze`,
        {
          method: "GET",
          cache: "no-store",
        }
      );

      const data = await response.json();

      if (response.status === 404) {
        setAnalysis(null);
        return;
      }

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to load analysis."
        );
      }

      setAnalysis(data.analysis || null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load contract analysis."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [contractId]);

  useEffect(() => {
    fetchAnalysis();
  }, [fetchAnalysis]);

  // Generate or regenerate AI analysis
  const runAnalysis = async () => {
    if (!contractId) {
      setError("Contract ID is missing.");
      return;
    }

    try {
      setAnalyzing(true);
      setError("");
      setMessage("");

      const response = await fetch(
        `/api/contracts/${contractId}/analyze`,
        {
          method: "POST",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "AI analysis failed."
        );
      }

      if (!data.analysis) {
        throw new Error("No analysis report was returned.");
      }

      setAnalysis(data.analysis);
      setMessage("Your AI contract analysis report is ready.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to analyze contract."
      );
    } finally {
      setAnalyzing(false);
    }
  };

  // Refresh saved report
  const handleRefresh = () => {
    setRefreshing(true);
    fetchAnalysis();
  };

  return (
    <main className="min-h-screen bg-[#080D1B] text-white px-5 py-10">
      <div className="max-w-6xl mx-auto">

        {/* Back button */}
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-slate-400 hover:text-white mb-8"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 mb-9">
          <div>
            <p className="text-indigo-400 text-sm font-semibold tracking-wider">
              CLAUSEGUARD INTELLIGENCE
            </p>

            <h1 className="text-3xl md:text-4xl font-bold mt-3">
              AI Contract Analysis
            </h1>

            <p className="text-slate-400 mt-2">
              Understand your agreement and identify potential risks.
            </p>
          </div>

          {analysis && (
            <button
              onClick={runAnalysis}
              disabled={analyzing}
              className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 px-6 py-3 rounded-xl font-semibold transition"
            >
              {analyzing ? (
                <>
                  <Loader2 size={19} className="animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <RefreshCw size={18} />
                  Analyze Again
                </>
              )}
            </button>
          )}
        </div>

        {/* Loading existing report */}
        {loading && (
          <div className="flex items-center gap-3 bg-[#111B31] border border-white/10 rounded-xl p-4 mb-6">
            <Loader2
              size={20}
              className="animate-spin text-indigo-400"
            />
            <p className="text-sm text-slate-400">
              Checking for an existing analysis report...
            </p>
          </div>
        )}

        {/* Analysis progress */}
        {analyzing && (
          <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-xl p-5 mb-7">
            <div className="flex items-center gap-3">
              <Loader2 className="animate-spin text-indigo-400" />

              <div>
                <p className="font-medium">
                  Gemini is analyzing your contract
                </p>

                <p className="text-sm text-slate-400 mt-1">
                  Reviewing clauses, terms and potential risks.
                  Please wait.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Success */}
        {message && (
          <div className="bg-green-500/10 border border-green-500/20 text-green-300 rounded-xl p-4 mb-6 flex items-center gap-2">
            <CheckCircle2 size={19} />
            {message}
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-300 rounded-xl p-4 mb-6">
            <div className="flex items-center gap-2">
              <AlertTriangle size={18} />
              {error}
            </div>
          </div>
        )}

        {/* No analysis available */}
        {!loading && !analysis && !analyzing && (
          <div className="border border-dashed border-white/15 rounded-2xl p-8 md:p-14 text-center">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-indigo-500/10 flex items-center justify-center">
              <Sparkles size={30} className="text-indigo-400" />
            </div>

            <h2 className="text-xl font-semibold mt-5">
              Ready to Understand Your Contract?
            </h2>

            <p className="text-slate-400 mt-3 max-w-lg mx-auto leading-6">
              Generate a detailed report containing the contract
              summary, key terms, detected clauses, potential risks
              and recommendations.
            </p>

            <button
              onClick={runAnalysis}
              disabled={analyzing || !contractId}
              className="mt-7 inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 px-7 py-3.5 rounded-xl font-semibold transition"
            >
              <Sparkles size={19} />
              AI Contract Analysis
            </button>
          </div>
        )}

        {/* Complete report */}
        {analysis && (
          <div className="space-y-7">

            {/* Report generated */}
            <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-xl p-5 flex items-center gap-3">
              <CheckCircle2
                size={24}
                className="text-green-400 shrink-0"
              />

              <div>
                <h2 className="font-semibold">
                  AI Analysis Report Generated
                </h2>

                <p className="text-sm text-slate-400 mt-1">
                  Your saved contract analysis is displayed below.
                </p>
              </div>
            </div>

            {/* Summary and risk */}
            <section className="grid md:grid-cols-3 gap-5">
              <div className="md:col-span-2 bg-[#111B31] border border-white/10 rounded-2xl p-6">
                <div className="flex items-center gap-2 text-indigo-400">
                  <FileText size={20} />
                  <h2 className="font-semibold">
                    Contract Summary
                  </h2>
                </div>

                <p className="text-slate-300 leading-7 mt-5 whitespace-pre-line">
                  {analysis.summary}
                </p>
              </div>

              <div className="bg-[#111B31] border border-white/10 rounded-2xl p-6">
                <div className="flex items-center gap-2 text-orange-400">
                  <ShieldAlert size={20} />
                  <h2 className="font-semibold">
                    Overall Risk
                  </h2>
                </div>

                <div className="mt-7">
                  <RiskBadge level={analysis.overallRisk} />
                </div>

                <p className="text-slate-400 text-sm mt-5 leading-6">
                  Overall assessment based on the risks identified
                  in the supplied contract.
                </p>
              </div>
            </section>

            {/* Key terms */}
            <section className="bg-[#111B31] border border-white/10 rounded-2xl p-6">
              <h2 className="text-xl font-semibold">
                Key Contract Terms
              </h2>

              <div className="grid sm:grid-cols-2 gap-3 mt-5">
                {(analysis.keyTerms || []).map((term, index) => (
                  <div
                    key={index}
                    className="bg-[#080D1B] rounded-xl p-4 text-sm text-slate-300"
                  >
                    <span className="text-indigo-400 mr-2">
                      {index + 1}.
                    </span>
                    {term}
                  </div>
                ))}
              </div>
            </section>

            {/* Detected clauses */}
            <section className="bg-[#111B31] border border-white/10 rounded-2xl p-6">
              <h2 className="text-xl font-semibold">
                Detected Clauses
              </h2>

              <div className="space-y-4 mt-5">
                {(analysis.clauses || []).map((clause, index) => (
                  <div
                    key={index}
                    className="bg-[#080D1B] border border-white/5 rounded-xl p-5"
                  >
                    <div className="flex flex-wrap justify-between gap-3">
                      <div>
                        <h3 className="font-semibold">
                          {clause.title}
                        </h3>

                        <p className="text-xs text-indigo-400 mt-1">
                          {clause.category?.replaceAll("_", " ")}
                        </p>
                      </div>

                      <RiskBadge level={clause.riskLevel} />
                    </div>

                    <div className="mt-4">
                      <p className="text-xs text-slate-500 uppercase tracking-wider">
                        Original contract text
                      </p>

                      <p className="text-sm text-slate-300 mt-2 leading-6">
                        {clause.originalText}
                      </p>
                    </div>

                    <p className="text-sm text-slate-400 mt-4 leading-6">
                      <strong className="text-white">
                        Explanation:
                      </strong>{" "}
                      {clause.explanation}
                    </p>

                    <p className="text-sm text-slate-400 mt-2 leading-6">
                      <strong className="text-white">
                        Risk reason:
                      </strong>{" "}
                      {clause.riskReason}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Identified risks */}
            <section className="bg-[#111B31] border border-white/10 rounded-2xl p-6">
              <div className="flex items-center gap-2">
                <AlertTriangle className="text-orange-400" />
                <h2 className="text-xl font-semibold">
                  Identified Risks
                </h2>
              </div>

              {(analysis.risks || []).length === 0 ? (
                <p className="text-slate-400 mt-5">
                  No specific risks were identified in this analysis.
                </p>
              ) : (
                <div className="space-y-4 mt-5">
                  {analysis.risks.map((risk, index) => (
                    <div
                      key={index}
                      className="bg-[#080D1B] rounded-xl p-5"
                    >
                      <div className="flex flex-wrap justify-between gap-3">
                        <h3 className="font-semibold">
                          {risk.title}
                        </h3>

                        <RiskBadge level={risk.severity} />
                      </div>

                      <p className="text-sm text-slate-400 mt-3 leading-6">
                        {risk.description}
                      </p>

                      <p className="text-sm text-indigo-300 mt-3 leading-6">
                        Recommendation: {risk.recommendation}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Missing clauses */}
            <section className="bg-[#111B31] border border-white/10 rounded-2xl p-6">
              <h2 className="text-xl font-semibold">
                Potentially Missing Clauses
              </h2>

              {(analysis.missingClauses || []).length === 0 ? (
                <p className="text-slate-400 mt-5">
                  No potentially missing clauses were identified.
                </p>
              ) : (
                <div className="space-y-3 mt-5">
                  {analysis.missingClauses.map((item, index) => (
                    <div
                      key={index}
                      className="bg-[#080D1B] rounded-xl p-5"
                    >
                      <div className="flex justify-between gap-3">
                        <h3 className="font-semibold">
                          {item.clause}
                        </h3>

                        <RiskBadge level={item.importance} />
                      </div>

                      <p className="text-sm text-slate-400 mt-3 leading-6">
                        {item.explanation}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Recommendations */}
            <section className="bg-[#111B31] border border-white/10 rounded-2xl p-6">
              <div className="flex items-center gap-2">
                <Lightbulb className="text-yellow-400" />
                <h2 className="text-xl font-semibold">
                  Recommendations
                </h2>
              </div>

              <div className="space-y-3 mt-5">
                {(analysis.recommendations || []).map(
                  (item, index) => (
                    <div
                      key={index}
                      className="flex gap-3 bg-[#080D1B] rounded-xl p-4"
                    >
                      <CheckCircle2
                        size={19}
                        className="text-green-400 shrink-0 mt-0.5"
                      />

                      <p className="text-sm text-slate-300 leading-6">
                        {item}
                      </p>
                    </div>
                  )
                )}
              </div>
            </section>

            {/* Report footer */}
            <div className="border-t border-white/10 pt-5 flex flex-col sm:flex-row justify-between gap-3">
              <p className="text-xs text-slate-500">
                AI model: {analysis.model || "Gemini"}
              </p>

              <p className="text-xs text-slate-500">
                Last analyzed:{" "}
                {analysis.createdAt
                  ? new Date(analysis.createdAt).toLocaleString()
                  : "Not available"}
              </p>

              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className="text-xs text-indigo-400 flex items-center gap-2 disabled:opacity-50"
              >
                <RefreshCw
                  size={14}
                  className={refreshing ? "animate-spin" : ""}
                />
                {refreshing ? "Refreshing..." : "Refresh results"}
              </button>
            </div>
          </div>
        )}

        {/* Disclaimer */}
        <p className="text-center text-xs text-slate-600 mt-10 leading-6">
          ClauseGuard provides AI-generated informational insights,
          not legal advice. Always verify important findings against
          the original agreement.
        </p>
      </div>
    </main>
  );
}
