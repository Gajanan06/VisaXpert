const Application = require("../models/Application");
const User = require("../models/User");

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

module.exports = {
  adminDashboard,
  getAllApplications,
};