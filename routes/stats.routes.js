const router = require("express").Router();
const statsController = require("../controllers/stats.controller");

router.get("/freelancer/:userId", statsController.getFreelancerStats);
router.get("/client/:userId", statsController.getClientStats);
router.get("/admin", statsController.getAdminStats);
router.get("/admin/chart", statsController.getAdminChartData);
router.get("/admin/payments", statsController.getAllPayments);
router.get("/admin/ai-logs", statsController.getCalibrationLogs);
router.get("/admin/fraud-details", statsController.getFraudDetails);
router.get("/admin/forecast-insights", statsController.getForecastInsights);
router.get("/trends", statsController.getAITrends);
router.get('/displacement/:userId', statsController.getJobDisplacementPrediction);

module.exports = router;
