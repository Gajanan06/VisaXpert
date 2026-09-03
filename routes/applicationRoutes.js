const express = require("express");

const {
  createApplication,
  getMyApplications,
  getApplicationById,
  updateApplication,
  deleteApplication,
  uploadDocuments,
  submitApplication,
} = require("../controllers/applicationController");

const authMiddleware = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

router.use(authMiddleware);

router.post("/", createApplication);

router.get("/", getMyApplications);

router.get("/:id", getApplicationById);

router.put("/:id", updateApplication);

router.delete("/:id", deleteApplication);

router.post("/:id/documents",
  upload.fields([
    { name: "passport", maxCount: 1 },
    { name: "photo", maxCount: 1 },
    { name: "additionalDocument", maxCount: 1 },
  ]),
  uploadDocuments
);

router.post("/:id/submit", submitApplication);

module.exports = router;