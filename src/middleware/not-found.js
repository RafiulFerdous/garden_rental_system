const { sendError } = require("../utils/api-response");

const notFound = (req, res) => {
  return sendError(res, {
    statusCode: 404,
    message: `Route not found: ${req.originalUrl}`,
    code: "ROUTE_NOT_FOUND",
  });
};

module.exports = notFound;
