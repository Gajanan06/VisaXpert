const Application = require("../models/Application");

// Create new application
const createApplication = async (req, res) => {
  try {
    const application = await Application.create({
      user: req.user.userId,
    });

    res.status(201).json({
      message: "Application created successfully",
      application,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to create application",
      error: error.message,
    });
  }
};

// Get logged-in user's applications
const getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({
      user: req.user.userId,
    }).sort({ createdAt: -1 });

    res.json({
      applications,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch applications",
      error: error.message,
    });
  }
};

// Get single application
const getApplicationById = async (req, res) => {
  try {
    const application = await Application.findOne({
      _id: req.params.id,
      user: req.user.userId,
    });

    if (!application) {
      return res.status(404).json({
        message: "Application not found",
      });
    }

    res.json({
      application,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch application",
      error: error.message,
    });
  }
};

// Update application
const updateApplication = async (req, res) => {
  try {
    const application = await Application.findOne({
      _id: req.params.id,
      user: req.user.userId,
    });

    if (!application) {
      return res.status(404).json({
        message: "Application not found",
      });
    }

    if (application.status !== "Draft") {
      return res.status(400).json({
        message: "Only draft applications can be edited",
      });
    }

    Object.assign(application, req.body);

    await application.save();

    res.json({
      message: "Application updated successfully",
      application,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update application",
      error: error.message,
    });
  }
};

// Delete draft application
const deleteApplication = async (req, res) => {
  try {
    const application = await Application.findOne({
      _id: req.params.id,
      user: req.user.userId,
    });

    if (!application) {
      return res.status(404).json({
        message: "Application not found",
      });
    }

    if (application.status !== "Draft") {
      return res.status(400).json({
        message: "Only draft applications can be deleted",
      });
    }

    await application.deleteOne();

    res.json({
      message: "Application deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete application",
      error: error.message,
    });
  }
};


const uploadDocuments = async (req, res) => {
  try {
    const application = await Application.findOne({
      _id: req.params.id,
      user: req.user.userId,
    });

    if (!application) {
      return res.status(404).json({
        message: "Application not found",
      });
    }

    if (application.status !== "Draft") {
      return res.status(400).json({
        message: "Only draft applications can be edited",
      });
    }

    if (!req.files) {
      return res.status(400).json({
        message: "No documents uploaded",
      });
    }

    if (req.files.passport) {
      application.documents.passport =
        `/uploads/${req.files.passport[0].filename}`;
    }

    if (req.files.photo) {
      application.documents.photo =
        `/uploads/${req.files.photo[0].filename}`;
    }

    if (req.files.additionalDocument) {
      application.documents.additionalDocument =
        `/uploads/${req.files.additionalDocument[0].filename}`;
    }

    await application.save();

    res.json({
      message: "Documents uploaded successfully",
      documents: application.documents,
    });
  } catch (error) {
    console.error("Upload error:", error);

    res.status(500).json({
      message: "Failed to upload documents",
      error: error.message,
    });
  }
};

const submitApplication = async (req, res) => {
  try {
    const application = await Application.findOne({
      _id: req.params.id,
      user: req.user.userId,
    });

    if (!application) {
      return res.status(404).json({
        message: "Application not found",
      });
    }

    if (application.status !== "Draft") {
      return res.status(400).json({
        message: "Only draft applications can be submitted",
      });
    }

    // Basic validation
    if (
      !application.personalDetails?.firstName ||
      !application.personalDetails?.lastName
    ) {
      return res.status(400).json({
        message: "Please complete personal details",
      });
    }

    if (
      !application.passportDetails?.passportNumber ||
      !application.passportDetails?.expiryDate
    ) {
      return res.status(400).json({
        message: "Please complete passport details",
      });
    }

    if (
      !application.addressDetails?.addressLine ||
      !application.addressDetails?.city ||
      !application.addressDetails?.country
    ) {
      return res.status(400).json({
        message: "Please complete address details",
      });
    }

    if (
      !application.documents?.passport ||
      !application.documents?.photo
    ) {
      return res.status(400).json({
        message: "Passport and photo are required",
      });
    }

    application.status = "Submitted";

    await application.save();

    res.json({
      message: "Application submitted successfully",
      application,
    });
  } catch (error) {
    console.error("Submit application error:", error);

    res.status(500).json({
      message: "Failed to submit application",
      error: error.message,
    });
  }
};

module.exports = {
  createApplication,
  getMyApplications,
  getApplicationById,
  updateApplication,
  deleteApplication,
  uploadDocuments,
  submitApplication
};