const sendSuccess = (res, options = {}) => {
  const {
    statusCode = 200,
    message = "Request successful",
    data = null,
    meta = null,
  } = options;

  return res.status(statusCode).json({
    success: true,
    message,
    data,
    meta,
  });
};

const sendError = (res, options = {}) => {
  const {
    statusCode = 500,
    message = "Internal server error",
    code = "INTERNAL_SERVER_ERROR",
    details = null,
  } = options;

  return res.status(statusCode).json({
    success: false,
    message,
    error: {
      code,
      details,
    },
  });
};

module.exports = {
  sendSuccess,
  sendError,
};
