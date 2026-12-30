
"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  UploadCloud,
  FileText,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ALLOWED_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

export default function UploadContractPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function handleFileChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const selectedFile = event.target.files?.[0];

    setError("");
    setSuccess("");

    if (!selectedFile) return;

    if (!ALLOWED_TYPES.includes(selectedFile.type)) {
      setError("Only PDF and DOCX files are allowed.");
      event.target.value = "";
      setFile(null);
      return;
    }

    if (
      (selectedFile.type === "application/pdf" &&
        !selectedFile.name.toLowerCase().endsWith(".pdf")) ||
      (selectedFile.type !== "application/pdf" &&
        !selectedFile.name.toLowerCase().endsWith(".docx"))
    ) {
      setError("File extension does not match its type.");
      event.target.value = "";
      setFile(null);
      return;
    }

    if (
      selectedFile.size === 0 ||
      selectedFile.size > MAX_FILE_SIZE
    ) {
      setError(
        "File must be greater than 0 and no larger than 10 MB."
      );
      event.target.value = "";
      setFile(null);
      return;
    }

    setFile(selectedFile);
  }

  async function handleUpload(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (title.trim().length < 2) {
      setError(
        "Contract title must contain at least 2 characters."
      );
      return;
    }

    if (!file) {
      setError("Please select a contract document.");
      return;
    }

    const formData = new FormData();

    formData.append("title", title.trim());
    formData.append("description", description.trim());
    formData.append("file", file);

    // This page is specifically for AI contract review.
    formData.append("trackingType", "AI_REVIEW");

    // Default contract and payment statuses.
    formData.append("status", "PENDING");
    formData.append("paymentStatus", "INCOMPLETE");

    try {
      setLoading(true);

      const response = await fetch("/api/contracts", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Upload failed."
        );
      }

      setSuccess(
        "Your contract has been uploaded successfully!"
      );

      setTimeout(() => {
        router.push("/dashboard/contracts");
        router.refresh();
      }, 1000);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong during upload."
      );
    } finally {
      setLoading(false);
    }
  }

  function removeFile() {
    setFile(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  return (
    <main className="min-h-screen bg-[#080D1B] text-white px-6 py-10">
      <div className="max-w-3xl mx-auto">

        {/* Back button */}
        <Link
          href="/dashboard/contracts"
          className="inline-flex items-center gap-2 text-slate-400 hover:text-white mb-8"
        >
          <ArrowLeft size={18} />
          Back to Contracts
        </Link>

        {/* Heading */}
        <div className="mb-9">
          <p className="text-indigo-400 text-sm font-semibold tracking-wider">
            DOCUMENT MANAGEMENT
          </p>

          <h1 className="text-3xl md:text-4xl font-bold mt-3">
            Upload Contract
          </h1>

          <p className="text-slate-400 mt-3">
            Upload your agreement to ClauseGuard for AI-powered
            contract analysis and secure document storage.
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={handleUpload}
          className="bg-[#111B31] border border-white/10 rounded-2xl p-6 md:p-8 space-y-7"
        >

          {/* Title */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Contract Title{" "}
              <span className="text-red-400">*</span>
            </label>

            <input
              type="text"
              value={title}
              onChange={(event) =>
                setTitle(event.target.value)
              }
              placeholder="e.g. Freelance Service Agreement"
              maxLength={150}
              required
              className="w-full bg-[#080D1B] border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 transition placeholder:text-slate-600"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Description
              <span className="text-slate-500 ml-2">
                (Optional)
              </span>
            </label>

            <textarea
              value={description}
              onChange={(event) =>
                setDescription(event.target.value)
              }
              placeholder="Add a short description about this contract..."
              rows={4}
              maxLength={1000}
              className="w-full bg-[#080D1B] border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-indigo-500 transition resize-none placeholder:text-slate-600"
            />

            <p className="text-right text-xs text-slate-500 mt-1">
              {description.length}/1000
            </p>
          </div>

          {/* File Upload */}
          <div>
            <label className="block text-sm font-medium mb-3">
              Contract Document{" "}
              <span className="text-red-400">*</span>
            </label>

            {!file ? (
              <button
                type="button"
                onClick={() =>
                  fileInputRef.current?.click()
                }
                className="w-full border-2 border-dashed border-white/15 hover:border-indigo-500 rounded-2xl p-10 text-center transition"
              >
                <div className="w-14 h-14 mx-auto rounded-xl bg-indigo-500/10 flex items-center justify-center">
                  <UploadCloud
                    size={28}
                    className="text-indigo-400"
                  />
                </div>

                <p className="font-medium mt-4">
                  Click to select your document
                </p>

                <p className="text-sm text-slate-400 mt-2">
                  PDF or DOCX · Maximum size 10 MB
                </p>
              </button>
            ) : (
              <div className="bg-[#080D1B] border border-indigo-500/30 rounded-xl p-4 flex items-center gap-4">
                <div className="w-12 h-12 bg-indigo-500/10 rounded-xl flex items-center justify-center shrink-0">
                  <FileText className="text-indigo-400" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="font-medium truncate">
                    {file.name}
                  </p>

                  <p className="text-xs text-slate-400 mt-1">
                    {(file.size / (1024 * 1024)).toFixed(2)} MB
                  </p>
                </div>

                <button
                  type="button"
                  onClick={removeFile}
                  className="p-2 text-slate-400 hover:text-red-400"
                  title="Remove file"
                >
                  <X size={20} />
                </button>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          {/* Contract Type Information */}
          <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-xl p-4">
            <p className="text-indigo-300 font-medium text-sm">
              <span className="mr-2">✦</span>
              AI Contract Review
            </p>

            <p className="text-slate-400 text-xs mt-2 leading-5">
              Your uploaded document will be saved as an AI Review
              contract. You can generate an AI analysis report
              from your dashboard after uploading.
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-start gap-3 bg-red-500/10 border border-red-500/20 text-red-300 rounded-xl p-4 text-sm">
              <AlertCircle
                size={19}
                className="shrink-0 mt-0.5"
              />
              {error}
            </div>
          )}

          {/* Success */}
          {success && (
            <div className="flex items-start gap-3 bg-green-500/10 border border-green-500/20 text-green-300 rounded-xl p-4 text-sm">
              <CheckCircle2
                size={19}
                className="shrink-0 mt-0.5"
              />
              {success}
            </div>
          )}

          {/* Submit */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="submit"
              disabled={loading || !!success}
              className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 disabled:cursor-not-allowed rounded-xl py-3.5 font-semibold transition"
            >
              {loading ? (
                <>
                  <Loader2
                    size={19}
                    className="animate-spin"
                  />
                  Uploading...
                </>
              ) : (
                <>
                  <UploadCloud size={19} />
                  Upload for AI Review
                </>
              )}
            </button>

            <Link
              href="/dashboard/contracts"
              className="px-7 py-3.5 text-center rounded-xl border border-white/10 hover:bg-white/5 transition"
            >
              Cancel
            </Link>
          </div>

        </form>

        {/* Privacy note */}
        <p className="text-center text-xs text-slate-500 mt-7 leading-6">
          Your documents are stored using authenticated Cloudinary
          storage. ClauseGuard provides informational contract
          analysis and does not replace professional legal advice.
        </p>

      </div>
    </main>
  );
}
