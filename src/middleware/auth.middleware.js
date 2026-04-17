const { prisma } = require("../../lib/prisma");
const asyncHandler = require("../utils/async-handler");
const AppError = require("../utils/app-error");
const { verifyAccessToken } = require("../utils/jwt");

const protect = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new AppError("Authorization token is required", 401, "UNAUTHORIZED");
  }

  const token = authHeader.split(" ")[1];
  const decoded = verifyAccessToken(token);

  const user = await prisma.user.findUnique({
    where: { id: decoded.userId },
    include: { vendorProfile: true },
  });

  if (!user) {
    throw new AppError("User not found", 401, "UNAUTHORIZED");
  }

  req.user = user;
  next();
});

const authorize = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    return next(new AppError("Unauthorized", 401, "UNAUTHORIZED"));
  }

  if (!allowedRoles.includes(req.user.role)) {
    return next(new AppError("Forbidden: insufficient permissions", 403, "FORBIDDEN"));
  }

  next();
};

module.exports = {
  protect,
  authorize,
};
