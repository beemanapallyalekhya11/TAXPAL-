const express = require("express");
const router = express.Router();
const reportController = require("../controllers/reportController");
const authMiddleware = require("../middleware/authMiddleware");

// All routes require authentication
router.use(authMiddleware);

router.get("/", reportController.getAllReports);
router.get("/:id", reportController.getReportById);
router.post("/", reportController.createReport);
router.post("/pdf", reportController.generatePDF);
router.post("/csv", reportController.generateCSV);
router.delete("/:id", reportController.deleteReport);

module.exports = router;
