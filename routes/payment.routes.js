const router = require("express").Router();
const paymentController = require("../controllers/payment.controller");

router.post("/process", paymentController.processPayment);

module.exports = router;
