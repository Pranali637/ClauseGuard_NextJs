import mongoose, { Schema, models, model } from "mongoose";

const ClauseSchema = new Schema(
  {
    contract: {
      type: Schema.Types.ObjectId,
      ref: "Contract",
      required: true,
      index: true,
    },

    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      enum: [
        "PAYMENT",
        "TERMINATION",
        "CONFIDENTIALITY",
        "LIABILITY",
        "INTELLECTUAL_PROPERTY",
        "DISPUTE_RESOLUTION",
        "RENEWAL",
        "OTHER",
      ],
      default: "OTHER",
    },

    originalText: {
      type: String,
      required: true,
    },

    explanation: {
      type: String,
      default: "",
    },

    riskLevel: {
      type: String,
      enum: ["LOW", "MEDIUM", "HIGH", "CRITICAL"],
      default: "LOW",
    },

    riskReason: {
      type: String,
      default: "",
    },

    pageNumber: {
      type: Number,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const Clause =
  models.Clause || model("Clause", ClauseSchema);

export default Clause;
