const express = require("express");

const { adminDashboard, getAllApplications, getApplicationById, runAIAnalysis, updateApplicationStatus,} = require("../controllers/adminController");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const router = express.Router();

router.use(authMiddleware);
router.use(adminMiddleware);

router.get("/dashboard", adminDashboard);

router.get("/applications", getAllApplications);
router.get("/applications/:id", getApplicationById);
router.post("/applications/:id/analyze",runAIAnalysis);
router.patch("/applications/:id/status",updateApplicationStatus);

module.exports = router;