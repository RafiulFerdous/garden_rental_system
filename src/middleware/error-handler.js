const { Prisma } = require("@prisma/client");
const { sendError } = require("../utils/api-response");

const errorHandler = (error, req, res, next) => {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      return sendError(res, {
        statusCode: 409,
        message: "Resource already exists",
        code: "CONFLICT",
        details: error.meta,
      });
    }
  }

  return sendError(res, {
    statusCode: error.statusCode || 500,
    message: error.message || "Internal server error",
    code: error.code || "INTERNAL_SERVER_ERROR",
    details: error.details || null,
  });
};

module.exports = errorHandler;
