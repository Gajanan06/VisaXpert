const Application = require("../models/Application");
const User = require("../models/User");
const { analyzeApplication } = require("../services/aiService");

const adminDashboard = async (req, res) => {
  try {
    const totalApplications = await Application.countDocuments();

    const submittedApplications = await Application.countDocuments({
      status: "Submitted",
    });

    const approvedApplications = await Application.countDocuments({
      status: "Approved",
    });

    const rejectedApplications = await Application.countDocuments({
      status: "Rejected",
    });

    const pendingApplications = await Application.countDocuments({
      status: {
        $in: ["Submitted", "In Review", "Requires Attention"],
      },
    });

    const totalUsers = await User.countDocuments({
      role: "user",
    });

    res.json({
      statistics: {
        totalApplications,
        submittedApplications,
        approvedApplications,
        rejectedApplications,
        pendingApplications,
        totalUsers,
      },
    });
  } catch (error) {
    console.error("Admin dashboard error:", error);

    res.status(500).json({
      message: "Failed to load admin dashboard",
      error: error.message,
    });
  }
};

const getAllApplications = async (req, res) => {
  try {
    const applications = await Application.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.json({
      applications,
    });
  } catch (error) {
    console.error("Get admin applications error:", error);

    res.status(500).json({
      message: "Failed to fetch applications",
      error: error.message,
    });
  }
};

const getApplicationById = async (req, res) => {
  try {
    const application = await Application.findById(
      req.params.id
    ).populate("user", "name email");

    if (!application) {
      return res.status(404).json({
        message: "Application not found",
      });
    }

    res.json({
      application,
    });
  } catch (error) {
    console.error(
      "Get admin application error:",
      error
    );

    res.status(500).json({
      message: "Failed to fetch application",
      error: error.message,
    });
  }
};

const runAIAnalysis = async (req, res) => {
  try {
    const application = await Application.findById(
      req.params.id
    );

    if (!application) {
      return res.status(404).json({
        message: "Application not found",
      });
    }

    const result = await analyzeApplication(application);

    application.aiAnalysis = {
      riskScore: result.riskScore,
      riskLevel: result.riskLevel,
      summary: result.summary,
    };

    if (application.status === "Submitted") {
      application.status = "In Review";
    }

    await application.save();

    res.json({
      message: "AI analysis completed",
      aiAnalysis: application.aiAnalysis,
      status: application.status,
    });
  } catch (error) {
    console.error("AI analysis error:", error);

    res.status(500).json({
      message: "Failed to analyze application",
      error: error.message,
    });
  }
};

const updateApplicationStatus = async (req, res) => {
  try {
    const { status, notes } = req.body;

    const allowedStatuses = [
      "Approved",
      "Rejected",
      "Requires Attention",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid application status",
      });
    }

    const application = await Application.findById(req.params.id);

    if (!application) {
      return res.status(404).json({
        message: "Application not found",
      });
    }

    if (application.status === "Draft") {
      return res.status(400).json({
        message: "Draft applications cannot be reviewed",
      });
    }

    application.status = status;

    application.adminReview = {
      status,
      notes: notes || "",
      reviewedAt: new Date(),
    };

    await application.save();

    res.status(200).json({
      message: `Application ${status.toLowerCase()} successfully`,
      application,
    });
  } catch (error) {
    console.error("Update application status error:", error);

    res.status(500).json({
      message: "Server error",
    });
  }
};

module.exports = {
  adminDashboard,
  getAllApplications,
  getApplicationById,
  runAIAnalysis,
  updateApplicationStatus,
};