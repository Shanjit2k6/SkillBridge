const router = require("express").Router();
const freelancerController = require("../controllers/freelancer.controller");

router.post("/create", freelancerController.create);
router.get("/all", freelancerController.all);
router.get("/performance/:id", freelancerController.getPerformancePrediction);
router.post("/upload-certificate", freelancerController.uploadMiddleware, freelancerController.uploadCertificate);
router.get("/certificates/:id", freelancerController.getCertificates);
router.get("/:id", freelancerController.get);

module.exports = router;