
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

import {
  FileText,
  ExternalLink,
  Sparkles,
  Loader2,
  RefreshCw,
  AlertCircle,
  Trash2,
  CheckCircle2,
  XCircle,
  X,
} from "lucide-react";

interface Contract {
  _id: string;
  fileName: string;
  description?: string;
  fileUrl?: string | null;
  trackingType: "AI_REVIEW" | "TRACK_ONLY";
  startDate?: string | null;
  endDate?: string | null;
  status:
    | "PENDING"
    | "IN_PROGRESS"
    | "COMPLETED"
    | "NOT_COMPLETED"
    | "ON_HOLD"
    | "CANCELLED";
  paymentStatus: "COMPLETED" | "INCOMPLETE";
  analysisStatus?:
    | "NOT_STARTED"
    | "PENDING"
    | "IN_PROGRESS"
    | "COMPLETED"
    | "FAILED";
  createdAt?: string;
}

interface Toast {
  type: "success" | "error";
  message: string;
}

const statusOptions = [
  "PENDING",
  "IN_PROGRESS",
  "COMPLETED",
  "NOT_COMPLETED",
  "ON_HOLD",
  "CANCELLED",
] as const;

const paymentOptions = ["COMPLETED", "INCOMPLETE"] as const;

function formatDate(date?: string | null) {
  if (!date) return "Not specified";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not specified";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getStatusStyle(status: string) {
  switch (status) {
    case "COMPLETED":
      return "text-green-400 bg-green-500/10 border-green-500/20";
    case "IN_PROGRESS":
      return "text-blue-400 bg-blue-500/10 border-blue-500/20";
    case "NOT_COMPLETED":
    case "CANCELLED":
      return "text-red-400 bg-red-500/10 border-red-500/20";
    case "ON_HOLD":
      return "text-yellow-400 bg-yellow-500/10 border-yellow-500/20";
    default:
      return "text-slate-400 bg-slate-500/10 border-slate-500/20";
  }
}

export default function ContractsTable() {
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [toast, setToast] = useState<Toast | null>(null);

  // Automatically hide toast after 3 seconds
  useEffect(() => {
    if (!toast) return;

    const timer = window.setTimeout(() => {
      setToast(null);
    }, 3000);

    return () => window.clearTimeout(timer);
  }, [toast]);

  const showToast = (type: Toast["type"], message: string) => {
    setToast({ type, message });
  };

  // Fetch contracts
  const fetchContracts = useCallback(async () => {
    try {
      setError("");

      const response = await fetch("/api/contracts", {
        method: "GET",
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch contracts.");
      }

      setContracts(data.contracts || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load contracts."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchContracts();
  }, [fetchContracts]);

  // Update contract status or payment status
  const updateContract = async (
    contractId: string,
    field: "status" | "paymentStatus",
    value: string
  ) => {
    try {
      setUpdatingId(contractId);
      setError("");

      const response = await fetch(`/api/contracts/${contractId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ [field]: value }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update contract.");
      }

      setContracts((previousContracts) =>
        previousContracts.map((contract) =>
          contract._id === contractId
            ? { ...contract, [field]: value }
            : contract
        )
      );

      showToast("success", "Contract updated successfully.");
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Unable to update contract."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Delete contract
  const deleteContract = async (contract: Contract) => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete "${contract.fileName}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setDeletingId(contract._id);
      setError("");

      const response = await fetch(`/api/contracts/${contract._id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete contract.");
      }

      // Remove deleted contract immediately from the UI
      setContracts((previousContracts) =>
        previousContracts.filter((item) => item._id !== contract._id)
      );

      showToast("success", "Contract deleted successfully.");
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Unable to delete contract."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // Open original uploaded document
  const openDocument = (contractId: string) => {
    window.open(
      `/api/contracts/${contractId}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  // Refresh contracts
  const handleRefresh = () => {
    setRefreshing(true);
    fetchContracts();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 text-slate-400">
        <Loader2 size={22} className="animate-spin mr-3 text-indigo-400" />
        Loading your contracts...
      </div>
    );
  }

  return (
    <section className="mt-10 relative">
      {/* Toast notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed top-20 right-5 z-[100] flex items-center gap-3 rounded-xl border px-5 py-4 shadow-2xl backdrop-blur-md animate-in slide-in-from-right-5 ${
            toast.type === "success"
              ? "bg-[#10251F] border-emerald-500/30 text-emerald-300"
              : "bg-[#2A151B] border-red-500/30 text-red-300"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 size={21} className="shrink-0 text-emerald-400" />
          ) : (
            <XCircle size={21} className="shrink-0 text-red-400" />
          )}

          <span className="text-sm font-medium">{toast.message}</span>

          <button
            onClick={() => setToast(null)}
            className="ml-2 rounded-md p-1 opacity-70 hover:opacity-100"
            aria-label="Close notification"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white">Your Contracts</h2>
          <p className="text-sm text-slate-400 mt-2">
            Manage your documents, contract progress and payments.
          </p>
        </div>

        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-[#111B31] px-4 py-2 text-sm text-slate-300 hover:bg-[#1A2945] disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Error message */}
      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 p-4 mb-5 text-sm text-red-300">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Empty state */}
      {contracts.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-[#111B31] py-14 text-center">
          <FileText size={40} className="mx-auto text-slate-500 mb-4" />

          <h3 className="text-lg font-semibold text-white">
            No contracts added yet
          </h3>

          <p className="text-sm text-slate-400 mt-2">
            Start by reviewing a document or tracking a contract.
          </p>
        </div>
      ) : (
  <div className="w-full rounded-2xl border border-white/10 bg-[#111B31]">
  <table className="w-full table-fixed text-left">
    <colgroup>
  <col className="w-[20%]" />
  <col className="w-[10%]" />
  <col className="w-[10%]" />
  <col className="w-[14%]" />
  <col className="w-[13%]" />
  <col className="w-[10%]" />
  <col className="w-[15%]" />
  <col className="w-[8%]" />
</colgroup>
            <thead className="bg-[#17233B] border-b border-white/10">
              <tr>
                {[
                  "Document Name",
                  "Start Date",
                  "End Date",
                  "Contract Status",
                  "Payment Status",
                  "Type",
                  "AI Analysis",
                  "Actions",
                ].map((heading) => (
                  <th
                    key={heading}
                    className="px-5 py-4 text-xs font-semibold uppercase tracking-wider text-slate-400"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-white/5">
              {contracts.map((contract) => (
                <tr
                  key={contract._id}
                  className="hover:bg-white/[0.02] transition"
                >
                  {/* Document name */}
                  <td className="px-5 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 shrink-0 rounded-lg bg-indigo-500/10 flex items-center justify-center">
                        <FileText size={19} className="text-indigo-400" />
                      </div>

                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white max-w-[190px] truncate">
                          {contract.fileName}
                        </p>

                        <p className="text-xs text-slate-500 mt-1">
                          {contract.fileUrl
                            ? "Document uploaded"
                            : "No document attached"}
                        </p>
                      </div>

                      {contract.fileUrl && (
                        <button
                          onClick={() => openDocument(contract._id)}
                          title="Open original document"
                          className="shrink-0 p-2 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 transition"
                        >
                          <ExternalLink size={17} />
                        </button>
                      )}
                    </div>
                  </td>

                  {/* Start date */}
                  <td className="px-5 py-5 text-sm text-slate-300 whitespace-nowrap">
                    {formatDate(contract.startDate)}
                  </td>

                  {/* End date */}
                  <td className="px-5 py-5 text-sm text-slate-300 whitespace-nowrap">
                    {formatDate(contract.endDate)}
                  </td>

                  {/* Contract status */}
                  <td className="px-5 py-5">
                    <select
                      value={contract.status}
                      disabled={
                        updatingId === contract._id ||
                        deletingId === contract._id
                      }
                      onChange={(event) =>
                        updateContract(
                          contract._id,
                          "status",
                          event.target.value
                        )
                      }
                      className={`rounded-lg border px-3 py-2 text-xs font-semibold outline-none cursor-pointer disabled:opacity-50 ${getStatusStyle(
                        contract.status
                      )}`}
                    >
                      {statusOptions.map((status) => (
                        <option
                          key={status}
                          value={status}
                          className="bg-[#111B31] text-white"
                        >
                          {status.replaceAll("_", " ")}
                        </option>
                      ))}
                    </select>
                  </td>

                  {/* Payment status */}
                  <td className="px-5 py-5">
                    <select
                      value={contract.paymentStatus || "INCOMPLETE"}
                      disabled={
                        updatingId === contract._id ||
                        deletingId === contract._id
                      }
                      onChange={(event) =>
                        updateContract(
                          contract._id,
                          "paymentStatus",
                          event.target.value
                        )
                      }
                      className={`rounded-lg border px-3 py-2 text-xs font-semibold outline-none cursor-pointer disabled:opacity-50 ${
                        contract.paymentStatus === "COMPLETED"
                          ? "text-green-400 bg-green-500/10 border-green-500/20"
                          : "text-orange-400 bg-orange-500/10 border-orange-500/20"
                      }`}
                    >
                      {paymentOptions.map((status) => (
                        <option
                          key={status}
                          value={status}
                          className="bg-[#111B31] text-white"
                        >
                          {status}
                        </option>
                      ))}
                    </select>
                  </td>

                  {/* Tracking type */}
                  <td className="px-5 py-5">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                        contract.trackingType === "AI_REVIEW"
                          ? "bg-indigo-500/10 text-indigo-400"
                          : "bg-slate-500/10 text-slate-400"
                      }`}
                    >
                      {contract.trackingType === "AI_REVIEW"
                        ? "AI Review"
                        : "Track Only"}
                    </span>
                  </td>

                  {/* AI Analysis */}
                  <td className="px-5 py-5">
                    {contract.trackingType === "AI_REVIEW" ? (
                      <Link
                        href={`/dashboard/contracts/${contract._id}/analysis`}
                        className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-indigo-600 hover:bg-indigo-500 px-3 py-2 text-xs font-semibold text-white transition"
                      >
                        <Sparkles size={15} />
                        {contract.analysisStatus === "COMPLETED"
                          ? "View Report"
                          : "Review Contract"}
                      </Link>
                    ) : (
                      <span className="text-xs text-slate-500">
                        Not applicable
                      </span>
                    )}
                  </td>

                  {/* Delete action */}
                  <td className="px-5 py-5">
                    <button
                      onClick={() => deleteContract(contract)}
                      disabled={
                        deletingId === contract._id ||
                        updatingId === contract._id
                      }
                      title="Delete contract"
                      aria-label={`Delete ${contract.fileName}`}
                      className="inline-flex items-center justify-center rounded-lg border border-red-500/20 bg-red-500/10 p-2.5 text-red-400 hover:bg-red-500/20 hover:text-red-300 transition disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {deletingId === contract._id ? (
                        <Loader2 size={17} className="animate-spin" />
                      ) : (
                        <Trash2 size={17} />
                      )}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <p className="text-xs text-slate-500 mt-4">
        You can update contract and payment statuses whenever needed.
      </p>
    </section>
  );
}
