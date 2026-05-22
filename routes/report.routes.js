const express = require("express");
const router = express.Router();
const reportController = require("../controllers/report.controller");

router.post("/", reportController.submitReport);
router.get("/", reportController.getAllReports);
router.put("/:reportId/status", reportController.updateReportStatus);

module.exports = router;
