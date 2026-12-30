"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

import {
  FileText,
  Upload,
  Search,
  RefreshCw,
  Trash2,
  Sparkles,
  Calendar,
  HardDrive,
  AlertCircle,
} from "lucide-react";

interface Contract {
  _id: string;
  title?: string;
  description?: string;
  fileName?: string;
  fileType?: string | null;
  fileSize?: number | null;
  fileUrl?: string | null;
  trackingType?: "AI_REVIEW" | "TRACK_ONLY";
  status?: string;
  analysisStatus?: string;
  startDate?: string | null;
  endDate?: string | null;
  paymentStatus?: "COMPLETED" | "INCOMPLETE";
  createdAt?: string;
}

export default function ContractsPage() {
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchContracts = useCallback(async () => {
    try {
      setError("");

      const response = await fetch("/api/contracts", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to fetch contracts."
        );
      }

      setContracts(data.contracts || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while fetching contracts."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;

    async function loadContracts() {
      try {
        const response = await fetch("/api/contracts", {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Failed to fetch contracts."
          );
        }

        if (!ignore) {
          setContracts(data.contracts || []);
          setError("");
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong while fetching contracts."
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadContracts();

    return () => {
      ignore = true;
    };
  }, []);

  async function handleDelete(contractId: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this contract?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(contractId);
      setError("");

      const response = await fetch(
        `/api/contracts/${contractId}`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to delete contract."
        );
      }

      setContracts((previous) =>
        previous.filter(
          (contract) => contract._id !== contractId
        )
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to delete contract."
      );
    } finally {
      setDeletingId(null);
    }
  }

  // Safe search: older records may not contain every field.
  const filteredContracts = contracts.filter((contract) => {
    const searchValue = search.trim().toLowerCase();

    const title = contract.title || "";
    const fileName = contract.fileName || "";
    const description = contract.description || "";

    return (
      title.toLowerCase().includes(searchValue) ||
      fileName.toLowerCase().includes(searchValue) ||
      description.toLowerCase().includes(searchValue)
    );
  });

  function formatFileSize(bytes?: number | null) {
    if (!bytes || bytes <= 0) {
      return "Not available";
    }

    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  function formatDate(date?: string | null) {
    if (!date) return "Not specified";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not specified";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  function getStatusStyle(status?: string) {
    switch (status) {
      case "COMPLETED":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";

      case "IN_PROGRESS":
        return "bg-amber-500/10 text-amber-400 border-amber-500/20";

      case "FAILED":
      case "REJECTED":
      case "CANCELLED":
      case "NOT_COMPLETED":
        return "bg-red-500/10 text-red-400 border-red-500/20";

      default:
        return "bg-blue-500/10 text-blue-400 border-blue-500/20";
    }
  }

  function getContractName(contract: Contract) {
    return (
      contract.title ||
      contract.fileName ||
      "Untitled Contract"
    );
  }

  const analyzedContracts = contracts.filter(
    (contract) =>
      contract.trackingType === "AI_REVIEW" &&
      contract.analysisStatus === "COMPLETED"
  ).length;

  const pendingAnalysis = contracts.filter(
    (contract) =>
      contract.trackingType === "AI_REVIEW" &&
      contract.analysisStatus !== "COMPLETED"
  ).length;

  return (
    <div className="min-h-screen bg-[#09090f] text-white px-5 py-8 md:px-10">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5 mb-10">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
                <FileText
                  className="text-indigo-400"
                  size={23}
                />
              </div>

              <h1 className="text-3xl font-bold">
                My Contracts
              </h1>
            </div>

            <p className="text-gray-400">
              Upload, manage and analyze your legal documents.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={fetchContracts}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-3 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 transition disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-[#11111b] border border-white/10 rounded-2xl p-5">
            <p className="text-gray-400 text-sm">
              Total Contracts
            </p>

            <p className="text-3xl font-bold mt-2">
              {contracts.length}
            </p>
          </div>

          <div className="bg-[#11111b] border border-white/10 rounded-2xl p-5">
            <p className="text-gray-400 text-sm">
              Analyzed Contracts
            </p>

            <p className="text-3xl font-bold mt-2 text-emerald-400">
              {analyzedContracts}
            </p>
          </div>

          <div className="bg-[#11111b] border border-white/10 rounded-2xl p-5">
            <p className="text-gray-400 text-sm">
              Pending Analysis
            </p>

            <p className="text-3xl font-bold mt-2 text-amber-400">
              {pendingAnalysis}
            </p>
          </div>
        </div>

        {/* Search */}
        <div className="relative mb-7">
          <Search
            size={19}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
          />

          <input
            type="text"
            placeholder="Search contracts by title or file name..."
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            className="w-full bg-[#11111b] border border-white/10 rounded-xl pl-12 pr-4 py-4 outline-none focus:border-indigo-500 transition"
          />
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-center gap-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl p-4 mb-6">
            <AlertCircle size={19} />
            <p className="text-sm">{error}</p>
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24">
            <RefreshCw
              className="animate-spin text-indigo-400 mb-4"
              size={32}
            />

            <p className="text-gray-400">
              Loading your contracts...
            </p>
          </div>
        ) : filteredContracts.length === 0 ? (
          /* Empty State */
          <div className="bg-[#11111b] border border-white/10 rounded-2xl p-12 text-center">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-indigo-500/10 flex items-center justify-center mb-5">
              <FileText
                size={30}
                className="text-indigo-400"
              />
            </div>

            <h2 className="text-xl font-semibold mb-2">
              {search
                ? "No matching contracts found"
                : "No contracts yet"}
            </h2>

            <p className="text-gray-400 mb-6">
              {search
                ? "Try searching with a different keyword."
                : "Upload your first contract to get started."}
            </p>

            {!search && (
              <Link
                href="/dashboard/contracts/upload"
                className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 px-5 py-3 rounded-xl transition font-medium"
              >
                <Upload size={18} />
                Upload Your First Contract
              </Link>
            )}
          </div>
        ) : (
          /* Contract Cards */
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredContracts.map((contract) => {
              const isAIReview =
                contract.trackingType === "AI_REVIEW";

              const isAnalyzed =
                contract.analysisStatus === "COMPLETED";

              const name = getContractName(contract);

              return (
                <div
                  key={contract._id}
                  className="bg-[#11111b] border border-white/10 rounded-2xl p-6 hover:border-indigo-500/40 transition"
                >
                  <div className="flex items-start justify-between gap-3 mb-5">
                    <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center">
                      <FileText
                        size={23}
                        className="text-indigo-400"
                      />
                    </div>

                    <span
                      className={`text-xs font-medium px-3 py-1.5 rounded-full border ${getStatusStyle(
                        contract.status
                      )}`}
                    >
                      {(contract.status || "PENDING").replaceAll(
                        "_",
                        " "
                      )}
                    </span>
                  </div>

                  <h2 className="text-lg font-semibold mb-2 break-words">
                    {name}
                  </h2>

                  <p className="text-sm text-gray-400 truncate mb-5">
                    {contract.fileName || "No document uploaded"}
                  </p>

                  {contract.description && (
                    <p className="text-sm text-gray-500 line-clamp-2 mb-5">
                      {contract.description}
                    </p>
                  )}

                  <div className="space-y-3 text-sm text-gray-400 mb-6">
                    <div className="flex items-center gap-2">
                      <Calendar size={16} />

                      <span>
                        Start: {formatDate(contract.startDate)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Calendar size={16} />

                      <span>
                        End: {formatDate(contract.endDate)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <HardDrive size={16} />

                      <span>
                        {formatFileSize(contract.fileSize)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={
                          isAIReview
                            ? "text-indigo-400"
                            : "text-emerald-400"
                        }
                      >
                        {isAIReview ? "AI Review" : "Track Only"}
                      </span>
                    </div>
                  </div>

                  {/* AI Analysis Button */}
                  {isAIReview ? (
                   <Link
  href={`/dashboard/contracts/${contract._id}/analysis`}
  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
>
  <Sparkles size={15} />
  {contract.analysisStatus === "COMPLETED"
    ? "View Report"
    : "Review Contract"}
</Link>
                  ) : (
                    <div className="w-full text-center border border-white/10 text-gray-500 rounded-xl py-3 text-sm">
                      AI Analysis not selected
                    </div>
                  )}

                  {/* Delete Button */}
                  <button
                    type="button"
                    onClick={() =>
                      handleDelete(contract._id)
                    }
                    disabled={deletingId === contract._id}
                    className="w-full mt-3 flex items-center justify-center gap-2 border border-red-500/20 text-red-400 hover:bg-red-500/10 rounded-xl py-3 text-sm font-medium transition disabled:opacity-50"
                  >
                    <Trash2 size={16} />

                    {deletingId === contract._id
                      ? "Deleting..."
                      : "Delete Contract"}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
