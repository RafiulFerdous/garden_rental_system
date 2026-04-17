const express = require("express");
const { prisma } = require("../lib/prisma");
const apiRoutes = require("./routes");
const notFound = require("./middleware/not-found");
const errorHandler = require("./middleware/error-handler");
const { sendError, sendSuccess } = require("./utils/api-response");

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
  return sendSuccess(res, {
    message: "Garden Space Rental System API",
  });
});

app.get("/health", async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    return sendSuccess(res, {
      message: "Health check passed",
      data: {
        database: "connected",
      },
    });
  } catch (error) {
    return sendError(res, {
      statusCode: 500,
      message: error.message,
      code: "HEALTHCHECK_FAILED",
      details: {
        database: "disconnected",
      },
    });
  }
});

app.use("/api/v1", apiRoutes);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
