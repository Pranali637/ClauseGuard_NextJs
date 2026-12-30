
import { NextRequest, NextResponse } from "next/server";
import { Readable } from "stream";
import { z } from "zod";

import connectDB from "@/lib/mongodb";
import getCurrentUser from "@/lib/getCurrentUser";
import Contract from "@/models/Contract";
import cloudinary from "@/lib/cloudinary";
import { extractContractText } from "@/lib/extractContractText";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const PDF_TYPE = "application/pdf";

const DOCX_TYPE =
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

const ALLOWED_TYPES = [PDF_TYPE, DOCX_TYPE];

const uploadSchema = z.object({
  title: z.string().trim().min(2).max(150),
  description: z.string().trim().max(1000).optional(),
  trackingType: z.enum(["AI_REVIEW", "TRACK_ONLY"]),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  status: z.enum([
    "PENDING",
    "IN_PROGRESS",
    "COMPLETED",
    "NOT_COMPLETED",
    "ON_HOLD",
    "CANCELLED",
  ]),
  paymentStatus: z.enum(["COMPLETED", "INCOMPLETE"]),
});

function uploadToCloudinary(
  buffer: Buffer,
  fileName: string
): Promise<{
  secure_url: string;
  public_id: string;
}> {
  return new Promise((resolve, reject) => {
    const safeFileName = fileName.replace(
      /[^a-zA-Z0-9._-]/g,
      "_"
    );

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "clauseguard/contracts",
        public_id: `${Date.now()}-${safeFileName}`,
        resource_type: "raw",
        type: "authenticated",
      },
      (error, result) => {
        if (error || !result) {
          reject(error || new Error("Cloudinary upload failed"));
          return;
        }

        resolve({
          secure_url: result.secure_url,
          public_id: result.public_id,
        });
      }
    );

    Readable.from(buffer).pipe(uploadStream);
  });
}

function parseDate(value?: string): Date | null {
  if (!value) return null;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error("Please provide a valid contract date.");
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  if (
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== value
  ) {
    throw new Error("Please provide a valid contract date.");
  }

  return date;
}

// GET: Fetch all contracts belonging to the logged-in user
export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectDB();

    const contracts = await Contract.find({
      userId: user._id,
    })
      .select("-extractedText")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      contracts,
    });
  } catch (error) {
    console.error("Fetch contracts error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch contracts" },
      { status: 500 }
    );
  }
}

// POST: Create AI Review or Track Only contract
export async function POST(request: NextRequest) {
  let uploadedPublicId: string | null = null;

  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 }
      );
    }

    const formData = await request.formData();

    const validation = uploadSchema.safeParse({
      title: formData.get("title"),
      description: formData.get("description") || "",
      trackingType: formData.get("trackingType"),
      startDate: formData.get("startDate") || "",
      endDate: formData.get("endDate") || "",
      status: formData.get("status") || "PENDING",
      paymentStatus: formData.get("paymentStatus") || "INCOMPLETE",
    });

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: validation.error.issues[0].message,
        },
        { status: 400 }
      );
    }

    const data = validation.data;
    const fileValue = formData.get("file");

    const file =
      fileValue instanceof File && fileValue.size > 0
        ? fileValue
        : null;

    if (data.trackingType === "AI_REVIEW" && !file) {
      return NextResponse.json(
        {
          success: false,
          message: "Please upload a document for AI review.",
        },
        { status: 400 }
      );
    }

    const startDate = parseDate(data.startDate);
    const endDate = parseDate(data.endDate);

    if (
      startDate &&
      endDate &&
      endDate.getTime() < startDate.getTime()
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "End date cannot be earlier than start date.",
        },
        { status: 400 }
      );
    }

    let uploadedFile: {
      secure_url: string;
      public_id: string;
    } | null = null;

    let extractedText = "";
    let pageCount: number | null = null;

    let extractionStatus:
      | "NOT_STARTED"
      | "COMPLETED" = "NOT_STARTED";

    if (file) {
      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          {
            success: false,
            message: "File size must not exceed 10 MB.",
          },
          { status: 400 }
        );
      }

      if (!ALLOWED_TYPES.includes(file.type)) {
        return NextResponse.json(
          {
            success: false,
            message: "Only PDF and DOCX files are supported.",
          },
          { status: 400 }
        );
      }

      const extension = file.name.split(".").pop()?.toLowerCase();

      if (
        (file.type === PDF_TYPE && extension !== "pdf") ||
        (file.type === DOCX_TYPE && extension !== "docx")
      ) {
        return NextResponse.json(
          {
            success: false,
            message: "File extension does not match its file type.",
          },
          { status: 400 }
        );
      }

      const buffer = Buffer.from(await file.arrayBuffer());

      const isPdf =
        buffer.subarray(0, 5).toString() === "%PDF-";

      const isDocx =
        buffer.subarray(0, 2).toString() === "PK";

      if (
        (file.type === PDF_TYPE && !isPdf) ||
        (file.type === DOCX_TYPE && !isDocx)
      ) {
        return NextResponse.json(
          {
            success: false,
            message: "The uploaded document is invalid.",
          },
          { status: 400 }
        );
      }

      if (data.trackingType === "AI_REVIEW") {
        const extracted = await extractContractText(
          buffer,
          file.type
        );

        extractedText = extracted.text;
        pageCount = extracted.pageCount;
        extractionStatus = "COMPLETED";
      }

      await connectDB();

      uploadedFile = await uploadToCloudinary(
        buffer,
        file.name
      );

      uploadedPublicId = uploadedFile.public_id;
    } else {
      await connectDB();
    }

const contract = await Contract.create({
  userId: user._id,

  trackingType: data.trackingType,

  // Title entered by the user in the form
  title: data.title.trim(),

  // Original uploaded document filename
  fileName: uploadedFile
    ? file!.name
    : data.title,

  description: data.description || "",

  fileUrl: uploadedFile?.secure_url || null,
  fileType: file?.type || null,
  fileSize: file?.size || null,

  cloudinaryPublicId: uploadedFile?.public_id || null,
  storageProvider: uploadedFile ? "CLOUDINARY" : null,

  extractedText,
  extractionStatus,
  pageCount,
  extractedAt:
    extractionStatus === "COMPLETED" ? new Date() : null,

  startDate,
  endDate,

  status: data.status,
  paymentStatus: data.paymentStatus,

  analysisStatus: "NOT_STARTED",
});
    uploadedPublicId = null;

    return NextResponse.json(
      {
        success: true,
        message: "Contract created successfully.",
        contract: {
          _id: contract._id.toString(),
          fileName: contract.fileName,
          trackingType: contract.trackingType,
          startDate: contract.startDate,
          endDate: contract.endDate,
          status: contract.status,
          paymentStatus: contract.paymentStatus,
          fileUrl: contract.fileUrl,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create contract error:", error);

    if (uploadedPublicId) {
      try {
        await cloudinary.uploader.destroy(uploadedPublicId, {
          resource_type: "raw",
          type: "authenticated",
        });
      } catch (cleanupError) {
        console.error("Cloudinary cleanup error:", cleanupError);
      }
    }

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to create contract.",
      },
      { status: 500 }
    );
  }
}
