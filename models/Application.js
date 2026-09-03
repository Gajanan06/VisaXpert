const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    status: {
      type: String,
      enum: [
        "Draft",
        "Submitted",
        "In Progress",
        "In Review",
        "Requires Attention",
        "Approved",
        "Rejected",
      ],
      default: "Draft",
    },

    personalDetails: {
      firstName: {
        type: String,
        trim: true,
      },
      lastName: {
        type: String,
        trim: true,
      },
      dateOfBirth: String,
      gender: String,
      nationality: String,
      phone: String,
    },

    passportDetails: {
      passportNumber: String,
      issueDate: String,
      expiryDate: String,
      issuingCountry: String,
    },

    addressDetails: {
      addressLine: String,
      city: String,
      state: String,
      country: String,
      postalCode: String,
    },

    securityDeclaration: {
      criminalRecord: {
        type: Boolean,
        default: false,
      },
      visaRejection: {
        type: Boolean,
        default: false,
      },
      immigrationViolation: {
        type: Boolean,
        default: false,
      },
      additionalInformation: {
        type: String,
        trim: true,
      },
    },

    documents: {
      passport: String,
      photo: String,
      additionalDocument: String,
    },

    aiAnalysis: {
      riskScore: {
        type: Number,
        default: null,
      },
      riskLevel: {
        type: String,
        enum: ["Low", "Medium", "High", null],
        default: null,
      },
      summary: {
        type: String,
        default: "",
      },
    },

    adminReview: {
      status: {
        type: String,
        enum: ["Pending", "Approved", "Rejected", "Requires Attention"],
        default: "Pending",
      },
      notes: {
        type: String,
        default: "",
      },
      reviewedAt: {
        type: Date,
        default: null,
      },
    },
  },
  {
    timestamps: true,
  }
);

const Application = mongoose.model("Application", applicationSchema);

module.exports = Application;