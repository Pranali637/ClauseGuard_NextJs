import { NextResponse } from "next/server";
import mongoose from "mongoose";

import connectDB from "@/lib/mongodb";
import getCurrentUser from "@/lib/getCurrentUser";
import Contract from "@/models/Contract";

interface RouteParams {
  params: Promise<{
    contractId: string;
  }>;
}

export async function GET(
  request: Request,
  { params }: RouteParams
) {
  try {
    const user = await getCurrentUser();

  if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }  

    const { contractId } = await params;

    if (!mongoose.isValidObjectId(contractId)) {
      return NextResponse.json(
        { success: false, message: "Invalid contract ID" },
        { status: 400 }
      );
    }

    await connectDB();

    const contract = await Contract.findOne({
      _id: contractId,
      owner: user._id,
    }).select("title extractedText extractionStatus pageCount");

    if (!contract) {
      return NextResponse.json(
        { success: false, message: "Contract not found" },
        { status: 404 }
      );
    }

    if (contract.extractionStatus !== "COMPLETED") {
      return NextResponse.json(
        {
          success: false,
          message: "Contract text has not been extracted yet",
          extractionStatus: contract.extractionStatus,
        },
        { status: 409 }
      );
    }

    return NextResponse.json({
      success: true,
      title: contract.title,
      extractedText: contract.extractedText,
      pageCount: contract.pageCount,
    });
  } catch (error) {
    console.error("Fetch extracted text error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to retrieve contract text",
      },
      { status: 500 }
    );
  }
}
