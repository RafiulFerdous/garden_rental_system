const express = require("express");
const authController = require("./auth.controller");
const { protect } = require("../../middleware/auth.middleware");
const validate = require("../../middleware/validate.middleware");
const { authRateLimiter } = require("../../middleware/rate-limit.middleware");
const { registerSchema, loginSchema } = require("./auth.validation");

const router = express.Router();

router.post("/register", authRateLimiter, validate(registerSchema), authController.register);
router.post("/login", authRateLimiter, validate(loginSchema), authController.login);
router.get("/me", protect, authController.getMe);

module.exports = router;
