import mongoose, { Schema, models, model } from "mongoose";

const ContractSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    trackingType: {
      type: String,
      enum: ["AI_REVIEW", "TRACK_ONLY"],
      required: true,
      default: "TRACK_ONLY",
    },

    // Contract title entered by the user
    title: {
      type: String,
      required: true,
      trim: true,
    },

    // Original uploaded document filename
    fileName: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
      trim: true,
    },

    fileUrl: {
      type: String,
      default: null,
    },

    fileType: {
      type: String,
      default: null,
    },

    fileSize: {
      type: Number,
      default: null,
    },

    cloudinaryPublicId: {
      type: String,
      default: null,
    },

    storageProvider: {
      type: String,
      default: null,
    },

    originalFileName: {
      type: String,
      default: null,
    },

    extractedText: {
      type: String,
      default: "",
    },

    extractionStatus: {
      type: String,
      enum: ["NOT_STARTED", "COMPLETED", "FAILED"],
      default: "NOT_STARTED",
    },

    pageCount: {
      type: Number,
      default: null,
    },

    extractedAt: {
      type: Date,
      default: null,
    },

    startDate: {
      type: Date,
      default: null,
    },

    endDate: {
      type: Date,
      default: null,
    },

    status: {
      type: String,
      enum: [
        "PENDING",
        "IN_PROGRESS",
        "COMPLETED",
        "NOT_COMPLETED",
        "ON_HOLD",
        "CANCELLED",
      ],
      default: "PENDING",
    },

    paymentStatus: {
      type: String,
      enum: ["COMPLETED", "INCOMPLETE"],
      default: "INCOMPLETE",
    },

    analysisStatus: {
      type: String,
      enum: [
        "NOT_STARTED",
        "PENDING",
        "IN_PROGRESS",
        "COMPLETED",
        "FAILED",
      ],
      default: "NOT_STARTED",
    },

    analysis: {
      type: Schema.Types.Mixed,
      default: null,
    },

    analyzedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const Contract =
  models.Contract || model("Contract", ContractSchema);

export default Contract;
