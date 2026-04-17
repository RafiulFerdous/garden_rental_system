const rateLimit = require("express-rate-limit");
const { sendError } = require("../utils/api-response");

const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) =>
    sendError(res, {
      statusCode: 429,
      message: "Too many requests. Please try again later.",
      code: "RATE_LIMIT_EXCEEDED",
    }),
});

module.exports = {
  authRateLimiter,
};
