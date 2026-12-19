const express = require("express");
const router = express.Router();
const { register, login } = require("../controllers/authController");
const { authRateLimiter: authRateLimiter, loginRateLimiter: loginRateLimiter } = require("../middleware/rateLimiter");

router.post("/register", authRateLimiter, register);
router.post("/login", loginRateLimiter, login);

module.exports = router;
