const router = require("express").Router();
const jobController = require("../controllers/job.controller");

router.post("/create", jobController.create);
router.get("/", jobController.all);
router.post("/apply", jobController.applyJob);
router.get("/recommendations/:jobId", jobController.getAIRecommendedFreelancers);
router.get("/personalized/:freelancerId", jobController.getAIPersonalizedJobs);
router.get("/proposals/:jobId", jobController.getProposals);
router.patch("/proposals/:appId/status", jobController.updateProposalStatus);

module.exports = router;