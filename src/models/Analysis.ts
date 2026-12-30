
import { Schema, models, model } from "mongoose";

const AnalysisSchema = new Schema(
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

    summary: {
      type: String,
      required: true,
    },

    keyTerms: [
      {
        type: String,
      },
    ],

    clauses: [
      {
        title: String,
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
        },
        originalText: String,
        explanation: String,
        riskLevel: {
          type: String,
          enum: ["LOW", "MEDIUM", "HIGH", "CRITICAL"],
        },
        riskReason: String,
      },
    ],

    risks: [
      {
        title: String,
        description: String,
        severity: {
          type: String,
          enum: ["LOW", "MEDIUM", "HIGH", "CRITICAL"],
        },
        recommendation: String,
      },
    ],

    missingClauses: [
      {
        clause: String,
        importance: {
          type: String,
          enum: ["LOW", "MEDIUM", "HIGH"],
        },
        explanation: String,
      },
    ],

    recommendations: [
      {
        type: String,
        required: true,
      },
    ],

    overallRisk: {
      type: String,
      enum: ["LOW", "MEDIUM", "HIGH", "CRITICAL"],
      required: true,
    },

    model: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const Analysis =
  models.Analysis || model("Analysis", AnalysisSchema);

export default Analysis;
