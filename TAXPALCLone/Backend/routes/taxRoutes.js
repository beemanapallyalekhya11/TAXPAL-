const express = require("express");
const router = express.Router();
const taxController = require("../controllers/taxController");
const authMiddleware = require("../middleware/authMiddleware");

// All routes require authentication
router.use(authMiddleware);

router.get("/", taxController.getAllTaxEstimates);
router.get("/stats", taxController.getStats);
router.get("/:id", taxController.getTaxEstimateById);
router.post("/calculate", taxController.calculateTax);
router.delete("/:id", taxController.deleteTaxEstimate);

module.exports = router;
