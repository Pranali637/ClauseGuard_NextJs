
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { z } from "zod";

import connectDB from "@/lib/mongodb";
import getCurrentUser from "@/lib/getCurrentUser";
import Contract from "@/models/Contract";
import cloudinary from "@/lib/cloudinary";

export const runtime = "nodejs";

const updateSchema = z
  .object({
    status: z
      .enum([
        "PENDING",
        "IN_PROGRESS",
        "COMPLETED",
        "NOT_COMPLETED",
        "ON_HOLD",
        "CANCELLED",
      ])
      .optional(),

    paymentStatus: z.enum(["COMPLETED", "INCOMPLETE"]).optional(),
  })
  .refine(
    (data) =>
      data.status !== undefined || data.paymentStatus !== undefined,
    {
      message: "No update information provided.",
    }
  );

// ==========================================
// GET: OPEN ORIGINAL UPLOADED DOCUMENT
// ==========================================

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ contractId: string }> }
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
        { success: false, message: "Invalid contract ID." },
        { status: 400 }
      );
    }

    await connectDB();

    const contract = await Contract.findOne({
      _id: contractId,
      userId: user._id,
    });

    if (!contract) {
      return NextResponse.json(
        { success: false, message: "Contract not found." },
        { status: 404 }
      );
    }

    if (!contract.cloudinaryPublicId || !contract.fileName) {
      return NextResponse.json(
        {
          success: false,
          message: "No uploaded document found for this contract.",
        },
        { status: 404 }
      );
    }

    const extension = contract.fileName
      .split(".")
      .pop()
      ?.toLowerCase();

    if (!extension || !["pdf", "docx"].includes(extension)) {
      return NextResponse.json(
        {
          success: false,
          message: "Unsupported document format.",
        },
        { status: 400 }
      );
    }

    const publicId = contract.cloudinaryPublicId;

    console.log("Opening Cloudinary document:", publicId);

    const documentUrl = cloudinary.utils.private_download_url(
      publicId,
      extension,
      {
        resource_type: "raw",
        type: "authenticated",
        expires_at: Math.floor(Date.now() / 1000) + 300,
        attachment: false,
      }
    );

    return NextResponse.redirect(documentUrl);
  } catch (error) {
    console.error("Open contract document error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to open the uploaded document.",
      },
      { status: 500 }
    );
  }
}

// ==========================================
// PATCH: UPDATE CONTRACT AND PAYMENT STATUS
// ==========================================

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ contractId: string }> }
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
        { success: false, message: "Invalid contract ID." },
        { status: 400 }
      );
    }

    const body = await request.json();
    const validation = updateSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: validation.error.issues[0].message,
        },
        { status: 400 }
      );
    }

    await connectDB();

    const contract = await Contract.findOneAndUpdate(
      {
        _id: contractId,
        userId: user._id,
      },
      {
        $set: validation.data,
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!contract) {
      return NextResponse.json(
        { success: false, message: "Contract not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Contract updated successfully.",
      contract: {
        _id: contract._id.toString(),
        status: contract.status,
        paymentStatus: contract.paymentStatus,
      },
    });
  } catch (error) {
    console.error("Update contract error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to update contract.",
      },
      { status: 500 }
    );
  }
}

// ==========================================
// DELETE: DELETE CONTRACT
// ==========================================

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ contractId: string }> }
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
        { success: false, message: "Invalid contract ID." },
        { status: 400 }
      );
    }

    await connectDB();

    // Only delete a contract owned by the logged-in user
    const contract = await Contract.findOne({
      _id: contractId,
      userId: user._id,
    });

    if (!contract) {
      return NextResponse.json(
        { success: false, message: "Contract not found." },
        { status: 404 }
      );
    }

    // Save Cloudinary ID before deleting the database record
    const cloudinaryPublicId = contract.cloudinaryPublicId;

    // Delete contract from MongoDB
    await Contract.deleteOne({
      _id: contractId,
      userId: user._id,
    });

    // Delete uploaded document from Cloudinary if it exists
    if (cloudinaryPublicId) {
      try {
        const cloudinaryResult = await cloudinary.uploader.destroy(
          cloudinaryPublicId,
          {
            resource_type: "raw",
            type: "authenticated",
          }
        );

        console.log(
          "Cloudinary deletion result:",
          cloudinaryResult.result
        );
      } catch (cloudinaryError) {
        // Contract is already deleted from MongoDB.
        // Log the storage error for later cleanup.
        console.error(
          "Cloudinary document deletion failed:",
          cloudinaryError
        );
      }
    }

    return NextResponse.json({
      success: true,
      message: "Contract deleted successfully.",
    });
  } catch (error) {
    console.error("Delete contract error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to delete contract.",
      },
      { status: 500 }
    );
  }
}
