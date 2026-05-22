const router = require("express").Router();
const c = require("../controllers/auth.controller");
const upload = require("../utils/upload");
const passport = require("../config/passport.config");
const jwt = require("jsonwebtoken");

router.post("/register", c.register);
router.post("/login", c.login);
router.post("/admin-login", c.adminLogin);
router.post("/forgot-password", c.forgotPassword);
router.post("/verify-otp", c.verifyOTP);
router.post("/reset-password", c.resetPassword);
router.post("/update-profile", c.updateProfile);
router.post("/upload-pfp", upload.single('profile_pic'), c.uploadProfilePicture);
router.get("/admin/users", c.getAllUsers);
router.get("/admin/users/:id", c.getUserById);
router.put("/admin/users/:id", c.adminUpdateUser);
router.put("/admin/users/:id/status", c.updateUserStatus);
router.get("/check-email/:email", c.checkEmail);
router.post("/deactivate", c.deactivateAccount);
router.post("/delete", c.deleteAccount);

// Google OAuth Routes
router.get("/google", passport.authenticate('google', {
    scope: ['profile', 'email']
}));

router.get("/google/callback",
    passport.authenticate('google', { failureRedirect: '/login' }),
    c.oauthCallback
);

// Facebook OAuth Routes
router.get("/facebook", passport.authenticate('facebook', {
    scope: ['email', 'public_profile']
}));

router.get("/facebook/callback",
    passport.authenticate('facebook', { failureRedirect: '/login' }),
    c.oauthCallback
);

module.exports = router;