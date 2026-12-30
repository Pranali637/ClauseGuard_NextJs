"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  FileText,
  Search,
  Trash2,
  RefreshCw,
  ArrowLeft,
  Clock,
} from "lucide-react";

interface Contract {
  _id: string;
  title: string;
  description?: string;
  fileName: string;
  fileType: string;
  status: string;
  createdAt: string;
}

export default function ContractsPage() {
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Refresh contracts manually
  const fetchContracts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/contracts");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to load contracts");
      }

      setContracts(data.contracts);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial contract loading
  useEffect(() => {
    let ignore = false;

    fetch("/api/contracts")
      .then(async (response) => {
        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to load contracts"
          );
        }

        return data;
      })
      .then((data) => {
        if (!ignore) {
          setContracts(data.contracts);
          setError("");
          setLoading(false);
        }
      })
      .catch((err: unknown) => {
        if (!ignore) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong"
          );
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  // Delete contract
  async function deleteContract(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this contract?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`/api/contracts/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Delete failed");
      }

      setContracts((previous) =>
        previous.filter((contract) => contract._id !== id)
      );
    } catch (err) {
      alert(
        err instanceof Error
          ? err.message
          : "Something went wrong"
      );
    }
  }

  // Search contracts
  const filteredContracts = contracts.filter((contract) =>
    contract.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <main className="min-h-screen bg-[#080D1B] text-white px-6 py-10">
      <div className="max-w-7xl mx-auto">

        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-slate-400 hover:text-white mb-8"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 mb-10">
          <div>
            <p className="text-indigo-400 text-sm font-semibold tracking-wider">
              YOUR DOCUMENTS
            </p>

            <h1 className="text-3xl font-bold mt-2">
              Contract Management
            </h1>

            <p className="text-slate-400 mt-2">
              Manage and organize your agreements.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={fetchContracts}
              disabled={loading}
              className="p-3 rounded-xl border border-white/10 hover:bg-white/5 disabled:opacity-50"
              title="Refresh"
            >
              <RefreshCw
                size={19}
                className={loading ? "animate-spin" : ""}
              />
            </button>

            <Link
              href="/dashboard/contracts/upload"
              className="bg-indigo-600 hover:bg-indigo-500 px-5 py-3 rounded-xl font-medium transition"
            >
              + Upload Contract
            </Link>
          </div>
        </div>

        {/* Search */}
        <div className="bg-[#111B31] border border-white/10 rounded-xl flex items-center gap-3 px-4 py-3 mb-7">
          <Search className="text-slate-400" size={19} />

          <input
            type="text"
            placeholder="Search contracts..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="bg-transparent outline-none w-full text-sm placeholder:text-slate-500"
          />
        </div>

        {/* Content */}
        {loading ? (
          <div className="text-center py-20 text-slate-400">
            Loading your contracts...
          </div>
        ) : error ? (
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-5 text-red-300">
            {error}

            <button
              onClick={fetchContracts}
              className="block mt-3 underline"
            >
              Try again
            </button>
          </div>
        ) : filteredContracts.length === 0 ? (
          <div className="border border-dashed border-white/15 rounded-2xl py-20 px-6 text-center">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-indigo-500/10 flex items-center justify-center">
              <FileText
                size={30}
                className="text-indigo-400"
              />
            </div>

            <h2 className="text-xl font-semibold mt-5">
              {search
                ? "No matching contracts"
                : "No contracts yet"}
            </h2>

            <p className="text-slate-400 mt-2">
              {search
                ? "Try searching with a different title."
                : "Upload your first agreement to start managing it."}
            </p>

            {!search && (
              <Link
                href="/dashboard/contracts/upload"
                className="inline-block mt-6 bg-indigo-600 hover:bg-indigo-500 px-5 py-3 rounded-xl font-medium"
              >
                Upload your first contract
              </Link>
            )}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredContracts.map((contract) => (
              <div
                key={contract._id}
                className="bg-[#111B31] border border-white/10 rounded-2xl p-6 hover:border-indigo-500/40 transition"
              >
                <div className="flex items-start justify-between">
                  <div className="w-11 h-11 bg-indigo-500/10 rounded-xl flex items-center justify-center">
                    <FileText className="text-indigo-400" />
                  </div>

                  <button
                    onClick={() =>
                      deleteContract(contract._id)
                    }
                    className="text-slate-500 hover:text-red-400 p-2"
                    title="Delete contract"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>

                <h2 className="font-semibold text-lg mt-5 break-words">
                {contract.title}
                </h2> 

                <p className="text-slate-400 text-sm mt-2 line-clamp-2">
                {contract.description || contract.fileName}
                </p>  

                <div className="flex items-center justify-between mt-6 pt-4 border-t border-white/10">
                  <span className="text-xs text-indigo-300 bg-indigo-500/10 px-3 py-1 rounded-full">
                    {contract.status}
                  </span>

                  <span className="flex items-center gap-1 text-xs text-slate-500">
                    <Clock size={13} />
                    {new Date(
                      contract.createdAt
                    ).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Footer */}
        <p className="text-center text-xs text-slate-600 mt-12">
          ClauseGuard provides informational contract analysis.
          It does not replace professional legal advice.
        </p>

      </div>
    </main>
  );
}
