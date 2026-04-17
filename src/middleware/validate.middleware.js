const { ZodError } = require("zod");
const AppError = require("../utils/app-error");

const validate = (schema) => (req, res, next) => {
  try {
    const parsed = schema.parse({
      body: req.body,
      params: req.params,
      query: req.query,
    });

    req.body = parsed.body;
    req.params = parsed.params;
    req.query = parsed.query;

    next();
  } catch (error) {
    if (error instanceof ZodError) {
      return next(
        new AppError("Validation failed", 400, "VALIDATION_ERROR", error.issues)
      );
    }

    return next(error);
  }
};

module.exports = validate;
