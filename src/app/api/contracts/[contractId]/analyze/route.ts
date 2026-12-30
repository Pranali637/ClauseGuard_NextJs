
import { NextResponse } from "next/server";
import mongoose from "mongoose";

import connectDB from "@/lib/mongodb";
import getCurrentUser from "@/lib/getCurrentUser";
import Contract from "@/models/Contract";
import Analysis from "@/models/Analysis";
import { analyzeContract } from "@/lib/analyzeContract";
import { GEMINI_MODEL } from "@/lib/gemini";

export const runtime = "nodejs";
export const maxDuration = 60;

interface RouteParams {
  params: Promise<{
    contractId: string;
  }>;
}

// ==========================================
// POST: RUN AI ANALYSIS
// ==========================================

export async function POST(
  request: Request,
  { params }: RouteParams
) {
  try {
    // 1. Authenticate user
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    // 2. Extract contract ID
    const { contractId } = await params;

    if (!mongoose.isValidObjectId(contractId)) {
      return NextResponse.json(
        { success: false, message: "Invalid contract ID" },
        { status: 400 }
      );
    }

    // 3. Connect MongoDB
    await connectDB();

    // 4. Find contract belonging to logged-in user
    const contract = await Contract.findOne({
      _id: contractId,
      userId: user._id,
    });

    if (!contract) {
      return NextResponse.json(
        { success: false, message: "Contract not found" },
        { status: 404 }
      );
    }

    // 5. Check extraction status
    if (contract.extractionStatus !== "COMPLETED") {
      return NextResponse.json(
        {
          success: false,
          message: "Extract contract text before analysis",
        },
        { status: 400 }
      );
    }

    // 6. Check extracted text
    if (!contract.extractedText?.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "No extracted contract text is available",
        },
        { status: 400 }
      );
    }

    // 7. Mark AI analysis as in progress
    contract.analysisStatus = "IN_PROGRESS";
    await contract.save();

    try {
      // 8. Generate AI analysis
      const analysisResult = await analyzeContract(
        contract.extractedText
      );

      // 9. Save or update analysis
      const analysis = await Analysis.findOneAndUpdate(
        {
          contract: contract._id,
          owner: user._id,
        },
        {
          $set: {
            ...analysisResult,
            contract: contract._id,
            owner: user._id,
            model: GEMINI_MODEL,
          },
        },
        {
          new: true,
          upsert: true,
          runValidators: true,
          setDefaultsOnInsert: true,
        }
      );

      // 10. Update AI analysis information
      contract.analysisStatus = "COMPLETED";
      contract.analyzedAt = new Date();

      // Keep user's dashboard status unchanged.
      await contract.save();

      return NextResponse.json(
        {
          success: true,
          message: "Contract analysis completed successfully",
          analysis,
          contract: {
            id: contract._id.toString(),
            analysisStatus: contract.analysisStatus,
            analyzedAt: contract.analyzedAt,
            status: contract.status,
          },
        },
        { status: 200 }
      );
    } catch (analysisError) {
      // 11. Mark AI analysis as failed
      contract.analysisStatus = "FAILED";
      await contract.save();

      throw analysisError;
    }
  } catch (error) {
    console.error("Contract analysis error:", error);

    const message =
      error instanceof Error
        ? error.message
        : "Failed to analyze contract";

    const isGeminiUnavailable =
      message.toLowerCase().includes("gemini") &&
      (
        message.toLowerCase().includes("unavailable") ||
        message.toLowerCase().includes("taking too long")
      );

    return NextResponse.json(
      {
        success: false,
        message,
      },
      {
        status: isGeminiUnavailable ? 503 : 500,
      }
    );
  }
}

// ==========================================
// GET: RETRIEVE EXISTING ANALYSIS
// ==========================================

export async function GET(
  request: Request,
  { params }: RouteParams
) {
  try {
    // 1. Authenticate user
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    // 2. Extract contract ID
    const { contractId } = await params;

    // 3. Validate ID
    if (!mongoose.isValidObjectId(contractId)) {
      return NextResponse.json(
        { success: false, message: "Invalid contract ID" },
        { status: 400 }
      );
    }

    // 4. Connect MongoDB
    await connectDB();

    // 5. Verify contract ownership
    // Contract model uses userId, not owner.
    const contract = await Contract.findOne({
      _id: contractId,
      userId: user._id,
    }).select("_id");

    if (!contract) {
      return NextResponse.json(
        { success: false, message: "Contract not found" },
        { status: 404 }
      );
    }

    // 6. Find existing analysis
    const analysis = await Analysis.findOne({
      contract: contractId,
      owner: user._id,
    }).lean();

    if (!analysis) {
      return NextResponse.json(
        { success: false, message: "Analysis not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        analysis,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get analysis error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to retrieve analysis",
      },
      { status: 500 }
    );
  }
}
