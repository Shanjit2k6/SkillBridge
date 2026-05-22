const router = require("express").Router();
const c = require("../controllers/gig.controller");
router.get("/details/:id", c.getById);
router.post("/create",c.create);
router.get("/freelancer/:id", c.getByFreelancer);
router.get("/",c.all);
router.put("/:id", c.updateGig);
router.delete("/:id", c.removeGig);
module.exports = router;